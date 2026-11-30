const mongoose = require('mongoose');

/**
 * Extract the numeric portion of a prefixed registration/reference code (e.g., "S6401" -> 6401).
 * Only matches values starting with the given prefix followed immediately by digits.
 */
function parsePrefixedNumber(value, prefix = 'S') {
  if (typeof value !== 'string') return NaN;
  const trimmed = value.trim();
  const regex = new RegExp(`^${prefix}(\\d+)`, 'i');
  const match = trimmed.match(regex);
  if (!match) return NaN;
  const parsed = parseInt(match[1], 10);
  return Number.isSafeInteger(parsed) ? parsed : NaN;
}

/**
 * Format a numeric sequence into a prefixed registration/reference string (e.g., 6401 -> "S6401").
 */
function formatRefNo(num, prefix = 'S', padLength = 4) {
  return `${prefix}${String(num).padStart(padLength, '0')}`;
}

/**
 * Safely retrieve the legacy `registration_tbl` collection if it still exists in the database.
 */
async function getLegacyRegistrationCollection(UserModel) {
  try {
    const db = UserModel?.db?.db || mongoose.connection?.db;
    if (!db || typeof db.listCollections !== 'function') return null;
    const cols = await db.listCollections({ name: 'registration_tbl' }).toArray();
    if (cols && cols.length > 0) {
      return db.collection('registration_tbl');
    }
  } catch (err) {
    // Non-fatal if DB metadata check isn't supported (e.g., mocked models)
  }
  return null;
}

/**
 * Compute the next unique numeric `user_id` and prefixed `ref_no` / `registration_no` (e.g. "S6401").
 *
 * Avoids MongoDB lexicographic string-sort bugs (where "S999" sorts above "S6401" or "S10000"),
 * scans both `ref_no` and `registration_no` in `user_tbl`, and checks legacy `registration_tbl`
 * if that collection still exists in the database.
 */
async function generateNextUserIdentifiers(UserModel, options = {}) {
  const prefix = options.prefix || 'S';
  const padLength = options.padLength || 4;
  const prefixRegex = new RegExp(`^${prefix}\\d+`, 'i');

  // 1. Determine highest existing numeric user_id in user_tbl
  const maxUserById = await UserModel.findOne({ user_id: { $type: 'number' } })
    .sort({ user_id: -1 })
    .select({ user_id: 1 })
    .lean();

  let candidateUserId =
    maxUserById && Number.isFinite(maxUserById.user_id) && maxUserById.user_id >= 0
      ? Math.floor(maxUserById.user_id) + 1
      : 1;

  // 2. Determine true numeric maximum S-number across both ref_no and registration_no
  const existingCodeDocs = await UserModel.find({
    $or: [{ ref_no: prefixRegex }, { registration_no: prefixRegex }],
  })
    .select({ ref_no: 1, registration_no: 1, _id: 0 })
    .lean();

  let maxRefNum = 0;
  for (const doc of existingCodeDocs) {
    const fromRef = parsePrefixedNumber(doc?.ref_no, prefix);
    if (!Number.isNaN(fromRef) && fromRef > maxRefNum) {
      maxRefNum = fromRef;
    }
    const fromReg = parsePrefixedNumber(doc?.registration_no, prefix);
    if (!Number.isNaN(fromReg) && fromReg > maxRefNum) {
      maxRefNum = fromReg;
    }
  }

  // 3. Also inspect legacy `registration_tbl` if present so we never collide with unmerged records
  const legacyRegCollection = await getLegacyRegistrationCollection(UserModel);
  if (legacyRegCollection) {
    const legacyMaxUser = await legacyRegCollection
      .find({ user_id: { $type: 'number' } })
      .sort({ user_id: -1 })
      .limit(1)
      .project({ user_id: 1 })
      .toArray();
    if (legacyMaxUser[0] && Number.isFinite(legacyMaxUser[0].user_id)) {
      candidateUserId = Math.max(candidateUserId, Math.floor(legacyMaxUser[0].user_id) + 1);
    }

    const legacyCodeDocs = await legacyRegCollection
      .find(
        { $or: [{ ref_no: prefixRegex }, { registration_no: prefixRegex }] },
        { projection: { ref_no: 1, registration_no: 1, _id: 0 } }
      )
      .toArray();

    for (const doc of legacyCodeDocs) {
      const fromRef = parsePrefixedNumber(doc?.ref_no, prefix);
      if (!Number.isNaN(fromRef) && fromRef > maxRefNum) {
        maxRefNum = fromRef;
      }
      const fromReg = parsePrefixedNumber(doc?.registration_no, prefix);
      if (!Number.isNaN(fromReg) && fromReg > maxRefNum) {
        maxRefNum = fromReg;
      }
    }
  }

  let candidateNum = maxRefNum > 0 ? maxRefNum + 1 : candidateUserId;
  let candidateRefNo = formatRefNo(candidateNum, prefix, padLength);

  // 4. Verify uniqueness across user_tbl and legacy registration_tbl
  let attempts = 0;
  while (attempts < 1000) {
    attempts++;
    const conflictFilter = {
      $or: [
        { user_id: candidateUserId },
        { ref_no: candidateRefNo },
        { registration_no: candidateRefNo },
      ],
    };

    const existingUser = await UserModel.findOne(conflictFilter)
      .select({ _id: 1, user_id: 1, ref_no: 1, registration_no: 1 })
      .lean();

    const existingLegacy = legacyRegCollection
      ? await legacyRegCollection.findOne(conflictFilter, {
          projection: { _id: 1, user_id: 1, ref_no: 1, registration_no: 1 },
        })
      : null;

    if (!existingUser && !existingLegacy) {
      break;
    }

    const userIdTaken =
      existingUser?.user_id === candidateUserId || existingLegacy?.user_id === candidateUserId;
    const refTaken =
      existingUser?.ref_no === candidateRefNo ||
      existingUser?.registration_no === candidateRefNo ||
      existingLegacy?.ref_no === candidateRefNo ||
      existingLegacy?.registration_no === candidateRefNo;

    if (userIdTaken) {
      candidateUserId++;
    }
    if (refTaken || !userIdTaken) {
      candidateNum++;
      candidateRefNo = formatRefNo(candidateNum, prefix, padLength);
    }
  }

  return {
    userId: candidateUserId,
    refNo: candidateRefNo,
    sequenceNum: candidateNum,
  };
}

/**
 * Generate the next unique numeric transaction ID across both `transaction_id` and `transcation_id`.
 */
async function getNextTransactionId(TransactionModel) {
  const lastTrans = await TransactionModel.findOne({})
    .sort({ transaction_id: -1, transcation_id: -1 })
    .lean();
  const lastId = lastTrans?.transaction_id || lastTrans?.transcation_id || 0;
  let nextId = Number(lastId) + 1;
  if (!Number.isFinite(nextId) || nextId < 1) {
    nextId = 1;
  }
  while (await TransactionModel.exists({ $or: [{ transaction_id: nextId }, { transcation_id: nextId }] })) {
    nextId++;
  }
  return nextId;
}

/**
 * Generate a unique registration number (backward-compatible export).
 */
async function generateRegistrationNo(UserModel) {
  const model = UserModel || require('../models/user');
  const { refNo } = await generateNextUserIdentifiers(model);
  return refNo;
}

/**
 * Check whether a MongoDB E11000 duplicate key error occurred on generated sequence fields
 * (`user_id`, `ref_no`, or `registration_no`).
 */
function isSequenceDuplicateError(err) {
  if (!err) return false;
  const msg = typeof err.message === 'string' ? err.message : '';
  const isDup =
    err.code === 11000 ||
    err.code === 11001 ||
    msg.includes('E11000') ||
    msg.includes('duplicate key error');
  if (!isDup) return false;

  const sequenceKeys = ['user_id', 'ref_no', 'registration_no'];
  if (err.keyPattern && sequenceKeys.some((k) => Boolean(err.keyPattern[k]))) return true;
  if (err.keyValue && sequenceKeys.some((k) => Object.prototype.hasOwnProperty.call(err.keyValue, k))) {
    return true;
  }
  return sequenceKeys.some((k) => msg.includes(k));
}

module.exports = {
  parsePrefixedNumber,
  formatRefNo,
  generateNextUserIdentifiers,
  getNextTransactionId,
  generateRegistrationNo,
  isSequenceDuplicateError,
};
