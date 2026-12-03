import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const BACKEND_ROOT = path.join(REPO_ROOT, 'backend/matrimony-service');
const backendRequire = createRequire(path.join(BACKEND_ROOT, 'package.json'));

function hasIndexKeys(model, expectedKeys) {
  const indexes = model.schema.indexes();
  return indexes.some(([spec]) =>
    Object.entries(expectedKeys).every(([k, v]) => spec[k] === v)
  );
}

function makeMockQueryChain(rowsRef, capture) {
  const chain = {
    select(proj) {
      capture.select = proj;
      return chain;
    },
    sort(sortSpec) {
      capture.sort = sortSpec;
      return chain;
    },
    skip(n) {
      capture.skip = n;
      return chain;
    },
    limit(n) {
      capture.limit = n;
      return chain;
    },
    lean() {
      capture.usedLean = true;
      return Promise.resolve(rowsRef());
    },
  };
  return chain;
}

function makeMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

test('ensureIndexes: loads all 14 Mongoose models without OverwriteModelError and registers hot-path indexes', () => {
  const { INDEXED_MODELS } = backendRequire('./utils/ensureIndexes');
  assert.equal(INDEXED_MODELS.length, 14);

  const byName = new Map(INDEXED_MODELS.map((m) => [m.name, m.model]));
  const userModel = byName.get('user_tbl(UserModel)');
  const profileModel = byName.get('user_tbl(Profile)');
  const interestModel = byName.get('interests');
  const txModel = byName.get('transaction_tbl');
  const promoterModel = byName.get('promoter_tbl');

  assert.ok(userModel && profileModel && interestModel && txModel && promoterModel);

  // Hot UserModel indexes
  assert.equal(hasIndexKeys(userModel, { registration_no: 1 }), true);
  assert.equal(hasIndexKeys(userModel, { ref_no: 1 }), true);
  assert.equal(hasIndexKeys(userModel, { createdAt: -1, _id: -1 }), true);
  assert.equal(hasIndexKeys(userModel, { status: 1, caste: 1, gender: 1, age: 1 }), true);
  assert.equal(hasIndexKeys(userModel, { city: 1, state: 1 }), true);
  assert.equal(hasIndexKeys(userModel, { full_name: 1 }), true);
  assert.equal(
    userModel.schema.indexes().some(([, opts]) => opts?.name === 'user_search_text_idx'),
    true,
    'user_search_text_idx text index must be declared'
  );

  // Hot Interest indexes
  assert.equal(hasIndexKeys(interestModel, { recipient: 1, status: 1, createdAt: -1, _id: -1 }), true);
  assert.equal(hasIndexKeys(interestModel, { sender: 1, status: 1, createdAt: -1, _id: -1 }), true);

  // Profile model index parity
  assert.equal(hasIndexKeys(profileModel, { registration_no: 1, caste: 1 }), true);
});

test('ensureDatabaseIndexes: handles legacy IndexOptionsConflict gracefully without throwing', async () => {
  const { ensureDatabaseIndexes, INDEXED_MODELS } = backendRequire('./utils/ensureIndexes');
  const originals = INDEXED_MODELS.map((entry) => ({
    entry,
    origFn: entry.model.createIndexes,
  }));

  try {
    for (let i = 0; i < INDEXED_MODELS.length; i++) {
      INDEXED_MODELS[i].model.createIndexes =
        i === 0
          ? async () => {
              throw new Error('IndexOptionsConflict: legacy index differs');
            }
          : async () => [];
    }

    const results = await ensureDatabaseIndexes();
    assert.equal(results.length, 14);
    assert.equal(results[0].ok, false);
    assert.match(results[0].error, /IndexOptionsConflict/);
    assert.equal(results.slice(1).every((r) => r.ok === true), true);
  } finally {
    for (const { entry, origFn } of originals) {
      entry.model.createIndexes = origFn;
    }
  }
});

test('SecureImageHandler.processUserImages: batches BlurredImages + Interest queries (O(1)) and avoids blocking on blur cache miss', async () => {
  const Interest = backendRequire('./models/Intrest/Intrest');
  const BlurredImages = backendRequire('./models/blurredImages');
  const imageBlurPath = backendRequire.resolve('./utils/ImageBlur');
  const secureHandlerPath = backendRequire.resolve('./utils/SecureImageHandler');
  const origImageBlurCache = backendRequire.cache[imageBlurPath];
  const origSecureHandlerCache = backendRequire.cache[secureHandlerPath];

  let blurFindCalls = 0;
  let interestFindCalls = 0;
  let blurWarmCalls = 0;

  // Replace cached ImageBlur before loading SecureImageHandler so destructured import uses stub
  delete backendRequire.cache[secureHandlerPath];
  backendRequire.cache[imageBlurPath] = {
    id: imageBlurPath,
    filename: imageBlurPath,
    loaded: true,
    exports: {
      blurAndGetURL: async () => {
        blurWarmCalls += 1;
        return 'https://cdn.example/warm.jpg';
      },
    },
  };

  const origBlurFind = BlurredImages.find;
  const origBlurUpdate = BlurredImages.findOneAndUpdate;
  const origInterestFind = Interest.find;

  try {
    const { processUserImages } = backendRequire('./utils/SecureImageHandler');

    BlurredImages.find = (query) => {
      blurFindCalls += 1;
      assert.ok(Array.isArray(query?.user_id?.$in), 'BlurredImages.find must batch with $in');
      return {
        select() {
          return this;
        },
        lean: async () => [{ user_id: 'SS1', blurredImage: 'https://cdn.example/blur-ss1.jpg' }],
      };
    };
    BlurredImages.findOneAndUpdate = async () => ({});

    Interest.find = (query) => {
      interestFindCalls += 1;
      assert.equal(query.status, 'accepted');
      return {
        select() {
          return this;
        },
        lean: async () => [{ sender: 'SS100', recipient: 'SS2' }],
      };
    };

    const batch = Array.from({ length: 12 }, (_, idx) => ({
      registration_no: `SS${idx + 1}`,
      ref_no: `SS${idx + 1}`,
      image_verification: 'active',
      image: idx % 2 === 0
        ? `https://ik.imagekit.io/demo/p${idx + 1}.jpg`
        : `https://example.com/p${idx + 1}.jpg`,
      secure_image: idx === 1 ? 'RequestUser' : 'PremiumUser',
    }));

    const out = await processUserImages(batch, 'SS100', 'FreeUser');
    assert.equal(out.length, 12);
    assert.equal(blurFindCalls, 1, 'Expected single batched BlurredImages $in query across 12 profiles');
    assert.equal(interestFindCalls, 1, 'Expected single batched Interest $in query across RequestUser profiles');
    // Cached blur hit on SS1
    assert.equal(out[0].image, 'https://cdn.example/blur-ss1.jpg');
    // RequestUser SS2 has accepted interest -> unblurred
    assert.equal(out[1].image, 'https://example.com/p2.jpg');
    // Cache miss on ImageKit SS3 -> instant non-blocking transform ?tr=bl-25
    assert.match(out[2].image, /\?tr=bl-25$/);
    // Sync request didn't block awaiting blurAndGetURL
    assert.equal(blurWarmCalls, 0);
    await new Promise((r) => setImmediate(r));
  } finally {
    BlurredImages.find = origBlurFind;
    BlurredImages.findOneAndUpdate = origBlurUpdate;
    Interest.find = origInterestFind;
    if (origImageBlurCache) {
      backendRequire.cache[imageBlurPath] = origImageBlurCache;
    } else {
      delete backendRequire.cache[imageBlurPath];
    }
    if (origSecureHandlerCache) {
      backendRequire.cache[secureHandlerPath] = origSecureHandlerCache;
    } else {
      delete backendRequire.cache[secureHandlerPath];
    }
  }
});

test('profileController.searchUsersByInput & getAllUserDetails: fast paths, regex escaping, limit clamping, lean & FreeUser masking', async () => {
  const UserModel = backendRequire('./models/user');
  const Interest = backendRequire('./models/Intrest/Intrest');
  const BlurredImages = backendRequire('./models/blurredImages');
  const { searchUsersByInput, getAllUserDetails } = backendRequire('./controllers/profileController');

  const origFind = UserModel.find;
  const origCount = UserModel.countDocuments;
  const origBlurFind = BlurredImages.find;
  const origInterestFind = Interest.find;

  const queries = [];
  let mockRows = [];
  let mockTotal = 0;

  try {
    BlurredImages.find = () => ({ select() { return this; }, lean: async () => [] });
    Interest.find = () => ({ select() { return this; }, lean: async () => [] });

    UserModel.countDocuments = async (filter) => {
      queries.push({ op: 'countDocuments', filter });
      return mockTotal;
    };

    UserModel.find = (filter) => {
      const capture = { op: 'find', filter };
      queries.push(capture);
      return makeMockQueryChain(() => mockRows, capture);
    };

    // 1. Empty input -> 400
    {
      const req = { query: { input: '   ' }, user: { user_role: 'FreeUser', ref_no: 'SS99' }, headers: {} };
      const res = makeMockRes();
      await searchUsersByInput(req, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.body.success, false);
    }

    // 2. Reg ID fast path ("ss102") -> exact uppercase lookup + FreeUser contact masking + password stripped
    queries.length = 0;
    mockRows = [
      {
        registration_no: 'SS102',
        ref_no: 'SS102',
        first_name: 'Meera',
        last_name: 'Nair',
        mobile_no: '9999988888',
        email_id: 'meera@example.com',
        password: 'hashed-secret-value',
        image_verification: 'pending',
      },
    ];
    {
      const req = {
        query: { input: 'ss102', limit: '500' },
        user: { user_role: 'FreeUser', ref_no: 'SS100' },
        headers: { 'x-project': 'sangamsathi' },
      };
      const res = makeMockRes();
      await searchUsersByInput(req, res);
      assert.equal(res.statusCode, 200);
      assert.equal(queries[0].usedLean, true);
      assert.equal(queries[0].limit, 100, 'limit=500 must be clamped to 100');
      assert.deepEqual(queries[0].filter.$or, [{ registration_no: 'SS102' }, { ref_no: 'SS102' }]);
      assert.equal(res.body.users[0].mobile_no, null);
      assert.equal(res.body.users[0].email_id, null);
      assert.equal('password' in res.body.users[0], false);
    }

    // 2b. Email fast path ("Alice@Example.com") -> lowercased indexed email lookup
    queries.length = 0;
    mockRows = [
      {
        registration_no: 'SS103',
        first_name: 'Alice',
        last_name: 'Rao',
        email_id: 'alice@example.com',
        mobile_no: '9888877777',
      },
    ];
    {
      const req = {
        query: { input: 'Alice@Example.com' },
        user: { user_role: 'PremiumUser', ref_no: 'SS100' },
        headers: {},
      };
      const res = makeMockRes();
      await searchUsersByInput(req, res);
      assert.equal(res.statusCode, 200);
      assert.deepEqual(queries[0].filter.$or, [
        { email_id: 'alice@example.com' },
        { username: 'alice@example.com' },
      ]);
      assert.equal(res.body.users[0].email_id, 'alice@example.com');
    }

    // 2c. Phone fast path ("9876543210") -> indexed mobile_no/mobile_numbers prefix lookup
    queries.length = 0;
    {
      const req = {
        query: { input: '9876543210' },
        user: { user_role: 'PremiumUser', ref_no: 'SS100' },
        headers: {},
      };
      const res = makeMockRes();
      await searchUsersByInput(req, res);
      assert.equal(res.statusCode, 200);
      assert.equal(queries[0].filter.$or[0].mobile_no, '9876543210');
    }

    // 3. Special regex chars ("C++ (Test) [blr]") -> safe regex escaping + default limit 40 + users:null when empty
    queries.length = 0;
    mockRows = [];
    {
      const req = {
        query: { input: 'C++ (Test) [blr]' },
        user: { user_role: 'PremiumUser', ref_no: 'SS100' },
        headers: {},
      };
      const res = makeMockRes();
      await searchUsersByInput(req, res);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.users, null);
      assert.equal(queries[0].limit, 40);
      const regexPattern = queries[0].filter.$or[0].full_name.$regex;
      assert.doesNotThrow(() => new RegExp(regexPattern, 'i'));
    }

    // 4. getAllUserDetails -> parallel countDocuments + indexed sort/skip/limit/lean + FreeUser masking
    queries.length = 0;
    mockTotal = 42;
    mockRows = [
      {
        registration_no: 'SS201',
        first_name: 'Kavya',
        last_name: 'Bhat',
        mobile_no: '9123456789',
        email_id: 'kavya@example.com',
      },
    ];
    {
      const req = {
        query: {},
        body: { page: 1, pageSize: 12 },
        user: { user_role: 'FreeUser', ref_no: 'SS100' },
        headers: {},
      };
      const res = makeMockRes();
      await getAllUserDetails(req, res);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.totalRecords, 42);
      assert.equal(res.body.currentPage, 1);
      assert.equal(res.body.pageSize, 12);
      assert.equal(res.body.content[0].full_name, 'Kavya Bhat');
      assert.equal(res.body.content[0].mobile_no, null);
      assert.equal(res.body.content[0].email_id, null);
      const findCall = queries.find((q) => q.op === 'find');
      assert.deepEqual(findCall.sort, { createdAt: -1, _id: -1 });
      assert.equal(findCall.skip, 12);
      assert.equal(findCall.limit, 12);
      assert.equal(findCall.usedLean, true);
    }
  } finally {
    UserModel.find = origFind;
    UserModel.countDocuments = origCount;
    BlurredImages.find = origBlurFind;
    Interest.find = origInterestFind;
  }
});

test('interestController.getReceivedInterests: DB-side pagination + omits undefined caste filter', async () => {
  const Interest = backendRequire('./models/Intrest/Intrest');
  const Profile = backendRequire('./models/profile');
  const BlurredImages = backendRequire('./models/blurredImages');
  const { getReceivedInterests } = backendRequire('./controllers/intrestController/interestController');

  const origIntCount = Interest.countDocuments;
  const origIntFind = Interest.find;
  const origProfFind = Profile.find;
  const origBlurFind = BlurredImages.find;

  let capturedProfileFilter = null;
  let capturedInterestCapture = null;

  try {
    BlurredImages.find = () => ({ select() { return this; }, lean: async () => [] });
    Interest.countDocuments = async () => 15;
    Interest.find = (filter) => {
      capturedInterestCapture = { filter };
      return makeMockQueryChain(
        () => [{ sender: 'SS201', recipient: 'SS100', status: 'pending' }],
        capturedInterestCapture
      );
    };
    Profile.find = (filter) => {
      capturedProfileFilter = filter;
      return makeMockQueryChain(
        () => [{ registration_no: 'SS201', first_name: 'Meera' }],
        {}
      );
    };

    const req = {
      params: { recipient: 'SS100' },
      body: { page: 0, pageSize: 5 },
      user: { user_role: 'FreeUser', ref_no: 'SS100' },
      headers: {},
    };
    const res = makeMockRes();
    await getReceivedInterests(req, res, () => {});
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.totalRecords, 15);
    assert.equal(capturedInterestCapture.limit, 5);
    assert.equal(capturedInterestCapture.usedLean, true);
    assert.equal('caste' in capturedProfileFilter, false, 'Must not inject undefined caste filter when project header absent');
    assert.equal(res.body.content[0].sender.registration_no, 'SS201');
  } finally {
    Interest.countDocuments = origIntCount;
    Interest.find = origIntFind;
    Profile.find = origProfFind;
    BlurredImages.find = origBlurFind;
  }
});
