const UserModel = require("../models/user");

const PAID_PLANS = ["SilverUser", "PremiumUser"];

/**
 * Parses a stored or submitted expiry date (Date object, YYYY-MM-DD string, or ISO string).
 * Date-only strings (YYYY-MM-DD) are normalized to 23:59:59.999 local time so the plan
 * remains active through the entire selected end date.
 */
function parseExpiryDate(expiryValue) {
  if (!expiryValue) return null;

  if (expiryValue instanceof Date) {
    return Number.isNaN(expiryValue.getTime()) ? null : expiryValue;
  }

  if (typeof expiryValue === "string") {
    const trimmed = expiryValue.trim();
    if (!trimmed) return null;

    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (dateOnlyMatch) {
      // Normalize to end-of-day IST (+05:30) so the calendar date stays identical in both UTC and IST
      const parsed = new Date(`${dateOnlyMatch[1]}-${dateOnlyMatch[2]}-${dateOnlyMatch[3]}T23:59:59.999+05:30`);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

/**
 * Returns true if the given expiry date is valid and strictly in the past.
 */
function isPlanExpired(expiryValue, now = new Date()) {
  const parsed = parseExpiryDate(expiryValue);
  if (!parsed) return false;
  return parsed.getTime() < now.getTime();
}

/**
 * Computes the plan expiry Date for an upgrade.
 * - Non-paid roles return null (clears expiry_date).
 * - If customEndDate is provided, uses that date (end of day for YYYY-MM-DD).
 * - Otherwise defaults to +6 months for SilverUser and +1 year for PremiumUser.
 */
function computePlanExpiryDate(targetUserType, customEndDate) {
  if (!PAID_PLANS.includes(targetUserType)) {
    return null;
  }

  if (customEndDate !== undefined && customEndDate !== null && String(customEndDate).trim() !== "") {
    const parsedCustom = parseExpiryDate(customEndDate);
    if (!parsedCustom) {
      throw new Error("Invalid endDate format. Expected YYYY-MM-DD or valid date.");
    }
    return parsedCustom;
  }

  const expiry = new Date();
  if (targetUserType === "SilverUser") {
    expiry.setMonth(expiry.getMonth() + 6);
  } else if (targetUserType === "PremiumUser") {
    expiry.setFullYear(expiry.getFullYear() + 1);
  }
  const yyyy = expiry.getFullYear();
  const mm = String(expiry.getMonth() + 1).padStart(2, "0");
  const dd = String(expiry.getDate()).padStart(2, "0");
  return new Date(`${yyyy}-${mm}-${dd}T23:59:59.999+05:30`);
}

/**
 * Finds all SilverUser / PremiumUser accounts whose expiry_date has passed
 * and converts them back to FreeUser while preserving active status.
 */
async function downgradeExpiredPlans() {
  try {
    const now = new Date();
    const candidates = await UserModel.find({
      $or: [
        { type_of_user: { $in: PAID_PLANS } },
        { user_role: { $in: PAID_PLANS } },
      ],
      expiry_date: { $exists: true, $nin: [null, ""] },
    })
      .select({ _id: 1, registration_no: 1, expiry_date: 1, type_of_user: 1, user_role: 1 })
      .lean();

    const expiredUsers = candidates.filter((u) => isPlanExpired(u.expiry_date, now));
    if (expiredUsers.length === 0) {
      return { downgradedCount: 0, registrationNos: [] };
    }

    const expiredIds = expiredUsers.map((u) => u._id);
    const registrationNos = expiredUsers.map((u) => u.registration_no).filter(Boolean);

    await UserModel.updateMany(
      { _id: { $in: expiredIds } },
      {
        $set: {
          type_of_user: "FreeUser",
          user_role: "FreeUser",
          expiry_date: null,
        },
      }
    );

    console.log(
      `[PlanExpiry] Downgraded ${expiredIds.length} expired user(s) to FreeUser:`,
      registrationNos
    );

    return { downgradedCount: expiredIds.length, registrationNos };
  } catch (error) {
    console.error("[PlanExpiry] Failed to downgrade expired plans:", error);
    return { downgradedCount: 0, registrationNos: [], error };
  }
}

/**
 * Starts a recurring background check (default every 1 hour) and runs an initial check
 * shortly after startup so expired plans are downgraded automatically.
 */
function startPlanExpiryScheduler(intervalMs = 60 * 60 * 1000) {
  const initialTimer = setTimeout(() => {
    downgradeExpiredPlans();
  }, 10 * 1000);
  if (typeof initialTimer.unref === "function") initialTimer.unref();

  const recurringTimer = setInterval(() => {
    downgradeExpiredPlans();
  }, intervalMs);
  if (typeof recurringTimer.unref === "function") recurringTimer.unref();
}

module.exports = {
  PAID_PLANS,
  parseExpiryDate,
  isPlanExpired,
  computePlanExpiryDate,
  downgradeExpiredPlans,
  startPlanExpiryScheduler,
};
