const AdminModel = require('../models/Admin');
const BlurredImages = require('../models/blurredImages');
const IncompletePayment = require('../models/IncompletePayment');
const MagicLoginToken = require('../models/MagicLoginToken');
const Profile = require('../models/profile');
const Transaction = require('../models/Transaction');
const UserModel = require('../models/user');
const WebEnquire = require('../models/WebEnquire');
const Interest = require('../models/Intrest/Intrest');
const NewsModel = require('../models/news/News');
const PromotersModel = require('../models/promoters/Promoters');
const PromotersEarningsModel = require('../models/promoters/PromotersEarnings');
const PromoterTransactionModel = require('../models/promoters/PromotersTransaction');
const AssistanceTransactionModel = require('../models/Transactions/AssistanceTransaction');

const INDEXED_MODELS = [
  { name: 'user_tbl(UserModel)', model: UserModel },
  { name: 'user_tbl(Profile)', model: Profile },
  { name: 'interests', model: Interest },
  { name: 'transaction_tbl', model: Transaction },
  { name: 'assistance_transaction_tbl', model: AssistanceTransactionModel },
  { name: 'promoter_tbl', model: PromotersModel },
  { name: 'promoters_earnings_tbl', model: PromotersEarningsModel },
  { name: 'promoters_transaction_tbl', model: PromoterTransactionModel },
  { name: 'admin_tbl', model: AdminModel },
  { name: 'blurredImages', model: BlurredImages },
  { name: 'IncompletePayment', model: IncompletePayment },
  { name: 'magic_login_tokens', model: MagicLoginToken },
  { name: 'news_events_tbl', model: NewsModel },
  { name: 'WebEnquire', model: WebEnquire },
];

/**
 * Safely ensures missing MongoDB indexes exist across all models without dropping
 * legacy indexes or crashing startup if duplicate legacy records exist.
 */
async function ensureDatabaseIndexes() {
  const results = [];
  for (const { name, model } of INDEXED_MODELS) {
    try {
      await model.createIndexes();
      results.push({ name, ok: true });
    } catch (err) {
      // Non-fatal: e.g. IndexOptionsConflict on pre-existing Atlas text/unique index or legacy duplicate rows
      console.warn(`[Indexes] Non-fatal warning creating indexes for ${name}: ${err.message}`);
      results.push({ name, ok: false, error: err.message });
    }
  }
  const okCount = results.filter((r) => r.ok).length;
  console.log(`[Indexes] Verified MongoDB indexes across ${okCount}/${results.length} model definitions.`);
  return results;
}

module.exports = { ensureDatabaseIndexes, INDEXED_MODELS };

