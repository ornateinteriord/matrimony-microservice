const UserModel = require("../../models/user");
const Transaction = require("../../models/Transaction");
const AssistanceTransactionModel = require("../../models/Transactions/AssistanceTransaction");
const PromotersModel = require("../../models/promoters/Promoters");
const NotificationModel = require("../../models/Notification");
const { NON_EMPTY_IMAGE_FILTER } = require("../../utils/notificationHelper");

const SUCCESS_STATUSES = ["SUCCESS", "TXN_SUCCESS", "success", "txn_success"];

const sumSuccessfulAmounts = async (Model) => {
  const res = await Model.aggregate([
    { $match: { status: { $in: SUCCESS_STATUSES } } },
    {
      $group: {
        _id: null,
        total: {
          $sum: {
            $convert: {
              input: "$amount",
              to: "double",
              onError: 0,
              onNull: 0,
            },
          },
        },
      },
    },
  ]);
  const raw = res?.[0]?.total || 0;
  return Math.round(raw * 100) / 100;
};

const getUserCounts = async (_req, res) => {
  try {
    const isFree = {
      $or: [{ type_of_user: "FreeUser" }, { user_role: "FreeUser" }],
      status: { $in: ["active", "Active"] },
    };
    const isSilver = {
      $or: [{ type_of_user: "SilverUser" }, { user_role: "SilverUser" }],
      status: { $in: ["active", "Active"] },
    };
    const isPremium = {
      $or: [{ type_of_user: "PremiumUser" }, { user_role: "PremiumUser" }],
      status: { $in: ["active", "Active"] },
    };
    const isPending = {
      status: { $in: ["pending", "Pending", "inactive", "Inactive"] },
      user_role: { $ne: "admin" },
    };
    const isSuccess = {
      status: { $in: ["active", "Active"] },
      user_role: { $ne: "admin" },
    };

    const [
      freeUserCount,
      silverUserCount,
      premiumUserCount,
      assistancePendingCount,
      assistanceSuccessCount,
      paidReceiptsTotal,
      assistanceReceiptsTotal,
      pendingTransactionsCount,
      pendingImageVerificationsCount,
      totalPromotersCount,
      unreadNotificationsCount,
    ] = await Promise.all([
      UserModel.countDocuments(isFree),
      UserModel.countDocuments(isSilver),
      UserModel.countDocuments(isPremium),
      UserModel.countDocuments(isPending),
      UserModel.countDocuments(isSuccess),
      sumSuccessfulAmounts(Transaction),
      sumSuccessfulAmounts(AssistanceTransactionModel),
      Transaction.countDocuments({
        is_handled: { $ne: true },
        PG_id: { $ne: "ADMIN_UPGRADE" },
        mode: { $ne: "Admin" },
      }),
      UserModel.countDocuments({
        $and: [
          { image_verification: { $in: ["pending", "Pending"] } },
          NON_EMPTY_IMAGE_FILTER,
        ],
      }),
      PromotersModel.countDocuments({}),
      NotificationModel.countDocuments({ is_read: false }),
    ]);

    const totalPaidUsers = silverUserCount + premiumUserCount;
    const totalOnlineReceipts =
      Math.round((paidReceiptsTotal + assistanceReceiptsTotal) * 100) / 100;

    res.status(200).json({
      success: true,
      counts: {
        freeUser: freeUserCount,
        silverUser: silverUserCount,
        premiumUser: premiumUserCount,
        totalPaidUsers,
        assistancePending: assistancePendingCount,
        assistanceSuccess: assistanceSuccessCount,
        paidReceiptsTotal,
        assistanceReceiptsTotal,
        totalOnlineReceipts,
        pendingTransactionsCount,
        pendingImageVerificationsCount,
        totalPromotersCount,
        unreadNotificationsCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserCounts,
};
