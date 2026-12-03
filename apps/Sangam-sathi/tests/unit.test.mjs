import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..');
const SRC_ROOT = path.join(APP_ROOT, 'src');

let tempDir;
let profileCompletion;
let compatibility;
let membership;
let storeMod;
let userApiMod;
let platformShellMod;
let hapticsMod;

function bundleTsModule(relPath, outName) {
  const entry = path.join(SRC_ROOT, relPath);
  const outfile = path.join(tempDir, outName);
  esbuild.buildSync({
    entryPoints: [entry],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    sourcemap: false,
    logLevel: 'silent',
    define: {
      'import.meta.env.VITE_API_URL': '"http://localhost:5000"',
      'import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY': '"pk_test_key"',
      'import.meta.env': '{"VITE_API_URL":"http://localhost:5000","VITE_IMAGEKIT_PUBLIC_KEY":"pk_test_key"}',
    },
  });
  return require(outfile);
}

before(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sangam-sathi-unit-'));
  profileCompletion = bundleTsModule('utils/profileCompletion.ts', 'profileCompletion.cjs');
  compatibility = bundleTsModule('utils/compatibility.ts', 'compatibility.cjs');
  membership = bundleTsModule('utils/membership.ts', 'membership.cjs');
  storeMod = bundleTsModule('store.ts', 'store.cjs');
  userApiMod = bundleTsModule('components/api/User/index.ts', 'userApi.cjs');
  platformShellMod = bundleTsModule('hooks/usePlatformShell.ts', 'platformShell.cjs');
  hapticsMod = bundleTsModule('utils/haptics.ts', 'haptics.cjs');
});

after(() => {
  if (tempDir && fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 1. Profile Completion % & Missing Field Checklist
// ---------------------------------------------------------------------------
test('profileCompletion: empty or null profile scores 0% and ranks highest-impact chips first', () => {
  const res = profileCompletion.computeProfileCompletion(null);
  assert.equal(profileCompletion.TOTAL_COMPLETION_WEIGHT, 100);
  assert.equal(res.percentage, 0);
  assert.equal(res.completedWeight, 0);
  assert.equal(res.totalWeight, 100);
  assert.equal(res.sections.length, 6);
  assert.ok(res.missingChips.length > 0);
  assert.equal(res.missingChips[0].key, 'primary_photo');
  assert.equal(res.missingChips[0].points, 10);
  assert.equal(res.missingChips[0].tabIndex, 3);

  // Verify chips remain sorted by descending point value
  for (let i = 1; i < res.missingChips.length; i++) {
    assert.ok(
      res.missingChips[i - 1].points >= res.missingChips[i].points,
      'missingChips must be sorted descending by points'
    );
  }
});

test('profileCompletion: ignores placeholder strings and deduplicates primary photo in images[]', () => {
  const res = profileCompletion.computeProfileCompletion({
    full_name: 'Ananya Sharma',
    educational_qualification: 'Select Qualification',
    occupation: 'N/A',
    image: 'https://ik.imagekit.io/demo/p1.jpg',
    images: ['https://ik.imagekit.io/demo/p1.jpg'],
    image_verification: 'pending',
  });

  const photoSection = res.sections.find((s) => s.key === 'photos');
  const careerSection = res.sections.find((s) => s.key === 'education_career');
  assert.equal(photoSection.earnedPoints, 10); // Primary only; p1 not double-counted as 2+ photos
  assert.equal(careerSection.earnedPoints, 0); // Placeholders ignored
  assert.ok(res.missingChips.some((c) => c.key === 'extra_photos' && c.tabIndex === 3));
  assert.ok(res.missingChips.some((c) => c.key === 'educational_qualification' && c.tabIndex === 2));
});

test('profileCompletion: numeric 0 siblings and fully populated profile reaches 100% with zero missing chips', () => {
  const fullProfile = {
    image: 'https://ik.imagekit.io/demo/1.jpg',
    images: ['https://ik.imagekit.io/demo/1.jpg', 'https://ik.imagekit.io/demo/2.jpg'],
    image_verification: 'active',
    full_name: 'Raghavendra Rao',
    date_of_birth: '1997-04-12',
    height: "5'10\"",
    marital_status: 'Unmarried',
    mother_tongue: 'Kannada',
    city: 'Bengaluru',
    pincode: '560001',
    address: '12 MG Road',
    religion: 'Hindu',
    caste: 'Brahmin',
    subcaste: 'Smartha',
    gotra: 'Bharadwaj',
    rashi: 'Vrishabha',
    nakshatra: 'Rohini',
    parents: [{ relation: 'Father', name: 'Suresh Rao' }],
    brother_younger_unmarried: 0,
    educational_qualification: 'B.Tech',
    occupation: 'Software Engineer',
    income_per_month: '150000',
    occupation_country: 'India',
    from_age_preference: 24,
    to_age_preference: 29,
    from_height_preference: "5'2\"",
    to_height_preference: "5'8\"",
    caste_preference: 'Brahmin',
    education_preference: 'Graduate',
    maritalstatus_preference: 'Unmarried',
    occupation_country_preference: 'India',
    diet: 'Veg',
    smoke: 'No',
    drink: 'No',
    bloodgroup: 'O+',
    body_type: 'Athletic',
    sunsign: 'Aries',
  };

  const res = profileCompletion.computeProfileCompletion(fullProfile);
  assert.equal(res.percentage, 100);
  assert.equal(res.completedWeight, 100);
  assert.equal(res.missingChips.length, 0);
  for (const sec of res.sections) {
    assert.equal(sec.percentage, 100);
    assert.ok(sec.tabIndex >= 0 && sec.tabIndex <= 5);
  }
});

// ---------------------------------------------------------------------------
// 2. Compatibility % Scoring, Height/Age Parsing & Discovery Filters
// ---------------------------------------------------------------------------
test('compatibility: parses heights and dates accurately across formats', () => {
  assert.equal(compatibility.parseHeightCm("5'4\""), 163);
  assert.equal(compatibility.parseHeightCm('172 cm'), 172);
  assert.equal(compatibility.parseHeightCm(168), 168);
  assert.equal(compatibility.parseHeightCm('invalid'), null);
  assert.equal(compatibility.formatHeightLabel("5'6\""), "5'6\"");
  assert.equal(compatibility.formatHeightLabel('170 cm'), '170 cm');
  assert.equal(compatibility.formatHeightLabel(''), 'Height N/A');

  const ageIso = compatibility.calculatePureAge('1998-01-01');
  assert.ok(typeof ageIso === 'number' && ageIso >= 25 && ageIso <= 35);
  const ageDmy = compatibility.calculatePureAge('15/05/1997');
  assert.ok(typeof ageDmy === 'number' && ageDmy >= 25 && ageDmy <= 35);
  assert.equal(compatibility.calculatePureAge('not-a-date'), null);
});

test('compatibility: computes score in [40, 99], caps matchReasons at 3, and flags verified/active status', () => {
  const now = Date.parse('2026-12-03T12:00:00Z');
  const viewer = {
    from_age_preference: 25,
    to_age_preference: 30,
    caste_preference: 'Brahmin',
    from_height_preference: "5'2\"",
    to_height_preference: "5'8\"",
    education_preference: 'B.Tech',
    city: 'Bengaluru',
    maritalstatus_preference: 'Unmarried',
    diet: 'Veg',
  };
  const candidate = {
    age: 27,
    height: "5'5\"",
    caste: 'Brahmin',
    educational_qualification: 'B.Tech',
    city: 'Bengaluru',
    marital_status: 'Unmarried',
    diet: 'Veg',
    image_verification: 'active',
    last_loggedin: '2026-12-02T10:00:00Z',
  };

  const res = compatibility.computeCompatibility(viewer, candidate, now);
  assert.ok(res.score >= 95 && res.score <= 99, `Expected high score, got ${res.score}`);
  assert.equal(res.isVerified, true);
  assert.equal(res.isRecentlyActive, true);
  assert.ok(res.matchReasons.length <= 3 && res.matchReasons.length > 0);
  assert.equal(new Set(res.matchReasons).size, res.matchReasons.length);

  // Stale login > 7 days ago
  const stale = compatibility.computeCompatibility(
    viewer,
    { ...candidate, last_loggedin: '2026-11-20T10:00:00Z', image_verification: 'pending' },
    now
  );
  assert.equal(stale.isRecentlyActive, false);
  assert.equal(stale.isVerified, false);
});

test('compatibility: one-sided empty to_age_preference must not falsely match young candidate via Number("") === 0', () => {
  const viewer = {
    from_age_preference: '28',
    to_age_preference: '',
  };
  const candidate = { age: 21 };
  const res = compatibility.computeCompatibility(viewer, candidate, Date.now());
  assert.equal(
    res.matchReasons.includes('Matches age preference'),
    false,
    'Candidate age 21 should NOT match from_age_preference=28 when to_age_preference is empty'
  );

  const upperOnlyViewer = { from_age_preference: '', to_age_preference: '27' };
  const olderRes = compatibility.computeCompatibility(upperOnlyViewer, { age: 35 }, Date.now());
  assert.equal(olderRes.matchReasons.includes('Matches age preference'), false);
  const youngerRes = compatibility.computeCompatibility(upperOnlyViewer, { age: 25 }, Date.now());
  assert.equal(youngerRes.matchReasons.includes('Matches age preference'), true);

  const minHeightOnly = { from_height_preference: "5'7\"", to_height_preference: '' };
  assert.equal(
    compatibility.computeCompatibility(minHeightOnly, { height: "5'10\"" }, Date.now()).matchReasons.includes('Height in range'),
    true
  );
  assert.equal(
    compatibility.computeCompatibility(minHeightOnly, { height: "5'1\"" }, Date.now()).matchReasons.includes('Height in range'),
    false
  );
});

test('compatibility & store: partial or null discoveryFilters never throw', () => {
  const cand = { registration_no: 'SS900', image_verification: 'active', city: 'Pune' };
  assert.equal(compatibility.matchesDiscoveryFilters(cand, null), true);
  assert.equal(compatibility.matchesDiscoveryFilters(cand, { verifiedOnly: true }), true);
  assert.equal(storeMod.countActiveDiscoveryFilters(null), 0);
  assert.equal(storeMod.countActiveDiscoveryFilters({ verifiedOnly: true }), 1);
});

test('compatibility: matchesDiscoveryFilters filters age, height, city, verifiedOnly, and shortlistedOnly', () => {
  const candA = {
    registration_no: 'SS101',
    age: 26,
    height: "5'4\"",
    city: 'Bengaluru',
    state: 'Karnataka',
    educational_qualification: 'M.Tech',
    marital_status: 'Unmarried',
    diet: 'Veg',
    image_verification: 'active',
  };
  const candB = {
    registration_no: 'SS102',
    age: 34,
    height: "5'11\"",
    city: 'Mysuru',
    state: 'Karnataka',
    educational_qualification: 'B.Com',
    marital_status: 'Divorced',
    diet: 'Non-Veg',
    image_verification: 'pending',
  };

  const f = {
    ...storeMod.DEFAULT_DISCOVERY_FILTERS,
    ageMin: 24,
    ageMax: 29,
    heightMin: 155,
    heightMax: 170,
    city: 'bengal',
    verifiedOnly: true,
    shortlistedOnly: true,
  };

  assert.equal(compatibility.matchesDiscoveryFilters(candA, f, ['SS101']), true);
  assert.equal(compatibility.matchesDiscoveryFilters(candA, f, []), false);
  assert.equal(compatibility.matchesDiscoveryFilters(candB, f, ['SS102']), false);
});

// ---------------------------------------------------------------------------
// 3. Membership Plans, Promo Pricing & Live Tier Resolution
// ---------------------------------------------------------------------------
test('membership: reads INR plans (₹999 Silver / ₹1499 Premium) and computes -₹100 promo pricing', () => {
  const plans = membership.getMembershipPlans();
  assert.equal(plans.length, 2);
  const silver = plans.find((p) => p.role === 'SilverUser');
  const premium = plans.find((p) => p.role === 'PremiumUser');
  assert.equal(silver.baseAmount, 999);
  assert.equal(premium.baseAmount, 1499);

  assert.deepEqual(membership.computePromoPrice(999, true), {
    originalBase: 999,
    discountApplied: 100,
    finalAmount: 899,
  });
  assert.deepEqual(membership.computePromoPrice(1499, false), {
    originalBase: 1499,
    discountApplied: 0,
    finalAmount: 1499,
  });
  assert.deepEqual(membership.computePromoPrice(50, true, 100), {
    originalBase: 50,
    discountApplied: 50,
    finalAmount: 0,
  });
});

test('membership: prioritizes live userProfile.type_of_user over stale JWT role and detects expiry', () => {
  const now = Date.parse('2026-12-03T12:00:00Z');

  // Upgraded user whose JWT still says FreeUser
  const upgraded = membership.resolveMembershipStatus(
    { type_of_user: 'PremiumUser', expiry_date: '2027-01-03T12:00:00Z' },
    'FreeUser',
    now
  );
  assert.equal(upgraded.tier, 'PremiumUser');
  assert.equal(upgraded.isPaidActive, true);
  assert.equal(upgraded.isFree, false);
  assert.equal(upgraded.isExpired, false);
  assert.equal(upgraded.daysRemaining, 31);

  // Expired SilverUser treated as Free for gated actions
  const expired = membership.resolveMembershipStatus(
    { type_of_user: 'SilverUser', expiry_date: '2026-11-30T12:00:00Z' },
    'SilverUser',
    now
  );
  assert.equal(expired.tier, 'SilverUser');
  assert.equal(expired.isExpired, true);
  assert.equal(expired.isPaidActive, false);
  assert.equal(expired.isFree, true);
  assert.equal(expired.displayTierLabel, 'Silver (Expired)');

  // Loading fallback uses token role
  const loading = membership.resolveMembershipStatus(undefined, 'FreeUser', now);
  assert.equal(loading.tier, 'FreeUser');
  assert.equal(loading.isFree, true);
});

// ---------------------------------------------------------------------------
// 4. Zustand Discovery Store: Pass Exclusion, Shortlist, Undo Stack & Filters
// ---------------------------------------------------------------------------
test('store: per-user passed/shortlist state, 20-item undo cap, and filter counts work cleanly', () => {
  const { useStore, DEFAULT_DISCOVERY_FILTERS, MAX_UNDO_STACK, countActiveDiscoveryFilters } = storeMod;

  useStore.setState({
    passedIdsByUser: {},
    shortlistedIdsByUser: {},
    undoStack: [],
    discoveryFilters: { ...DEFAULT_DISCOVERY_FILTERS },
    discoveryViewMode: 'deck',
  });

  const store = useStore.getState();
  store.markPassed('SS001', 'SS201');
  store.markPassed('SS001', 'SS201'); // idempotent
  store.markPassed('SS002', 'SS299'); // isolated per user
  assert.deepEqual(useStore.getState().passedIdsByUser.SS001, ['SS201']);
  assert.deepEqual(useStore.getState().passedIdsByUser.SS002, ['SS299']);

  useStore.getState().unmarkPassed('SS001', 'SS201');
  assert.deepEqual(useStore.getState().passedIdsByUser.SS001, []);

  assert.equal(useStore.getState().toggleShortlist('SS001', 'SS301'), true);
  assert.equal(useStore.getState().toggleShortlist('SS001', 'SS301'), false);
  useStore.getState().setShortlisted('SS001', 'SS302', true);
  assert.deepEqual(useStore.getState().shortlistedIdsByUser.SS001, ['SS302']);

  // Undo stack capped at MAX_UNDO_STACK (20) and pops per userRegNo
  for (let i = 1; i <= 25; i++) {
    useStore.getState().pushUndo({
      userRegNo: i === 24 ? 'SS002' : 'SS001',
      targetRegNo: `T${i}`,
      action: 'pass',
    });
  }
  assert.equal(useStore.getState().undoStack.length, MAX_UNDO_STACK);

  const poppedOther = useStore.getState().popUndo('SS002');
  assert.equal(poppedOther.targetRegNo, 'T24');
  assert.equal(useStore.getState().popUndo('SS002'), null);

  const poppedSelf = useStore.getState().popUndo('SS001');
  assert.equal(poppedSelf.targetRegNo, 'T25');

  // Active discovery filter counting
  assert.equal(countActiveDiscoveryFilters(DEFAULT_DISCOVERY_FILTERS), 0);
  useStore.getState().setDiscoveryFilters({ ageMin: 24, ageMax: 30, city: 'Mysuru', verifiedOnly: true });
  assert.equal(countActiveDiscoveryFilters(useStore.getState().discoveryFilters), 3);
  useStore.getState().resetDiscoveryFilters();
  assert.equal(countActiveDiscoveryFilters(useStore.getState().discoveryFilters), 0);
});

// ---------------------------------------------------------------------------
// 5. Interaction Set Extraction & Mutual Match Prefetch Mapping
// ---------------------------------------------------------------------------
test('userApi: extractInteractionSets extracts received, sent, connected, and excludes selfRegNo', () => {
  const sets = userApiMod.extractInteractionSets({
    selfRegNo: 'SS100',
    received: [
      { _id: 'i1', sender: { registration_no: 'SS201', first_name: 'Meera' } },
      { _id: 'i2', sender: 'SS100' }, // self ignored
    ],
    sent: [
      { _id: 'i3', recipient: { registration_no: 'SS202' } },
      { _id: 'i4', recipientdata: { ref_no: 'SS203' } },
    ],
    connections: [
      { sender: { registration_no: 'SS100' }, recipient: { registration_no: 'SS204' } },
      { sender: { registration_no: 'SS205' }, recipient: { registration_no: 'SS100' } },
      { profile: { registration_no: 'SS206' } },
    ],
    receivedTotalRecords: 5,
  });

  assert.deepEqual(sets.receivedSenderIds, ['SS201']);
  assert.equal(sets.receivedProfiles[0]._interestId, 'i1');
  assert.equal(sets.receivedTotalRecords, 5);
  assert.deepEqual(sets.sentRecipientIds, ['SS202', 'SS203']);
  assert.deepEqual(sets.connectedIds, ['SS204', 'SS205', 'SS206']);
  assert.deepEqual(sets.actedOnIds, ['SS202', 'SS203', 'SS204', 'SS205', 'SS206']);
});

// ---------------------------------------------------------------------------
// 6. Platform Shell & Haptics Safe Fallback on Non-Native Web / Node
// ---------------------------------------------------------------------------
test('platformShell & haptics: safe fallbacks on non-native environments never throw', () => {
  const info = platformShellMod.getPlatformShellInfo();
  assert.equal(info.isNative, false);
  assert.equal(info.isWeb, true);
  assert.equal(info.platform, 'web');

  assert.doesNotThrow(() => {
    hapticsMod.triggerHaptic('light');
    hapticsMod.triggerHaptic('success');
    hapticsMod.triggerHaptic('pass');
  });
});
