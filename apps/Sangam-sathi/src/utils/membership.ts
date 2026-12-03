import { membershipOptions } from "../assets/memberShipOptions/MemberShipPlans";

export type MembershipTier = "FreeUser" | "SilverUser" | "PremiumUser" | "Assistance";

export interface MembershipPlanItem {
  id: "silver" | "premium";
  role: "SilverUser" | "PremiumUser";
  name: string;
  shortName: string;
  originalAmount: number;
  baseAmount: number;
  originalPriceLabel: string;
  basePriceLabel: string;
  discountLabel: string;
  duration: string;
  durationMonths: number;
  features: string[];
  color: string;
  gradient: string;
  recommended: boolean;
}

export interface PromoPriceBreakdown {
  originalBase: number;
  discountApplied: number;
  finalAmount: number;
}

export interface ResolvedMembershipStatus {
  tier: MembershipTier;
  displayTierLabel: string;
  isFree: boolean;
  isPaidTier: boolean;
  isPaidActive: boolean;
  isExpired: boolean;
  expiryDate: string | null;
  daysRemaining: number | null;
}

export const PROMO_DISCOUNT_AMOUNT = 100;

const parseRupeeAmount = (priceStr: string, fallback: number): number => {
  const digits = String(priceStr || "").replace(/[^0-9]/g, "");
  const parsed = Number(digits);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const getMembershipPlans = (): MembershipPlanItem[] => {
  return membershipOptions.map((opt) => {
    const lowerName = String(opt.name || "").toLowerCase();
    const isPremium = lowerName.includes("premium");
    const role: "SilverUser" | "PremiumUser" = isPremium ? "PremiumUser" : "SilverUser";
    const baseFallback = isPremium ? 1499 : 999;
    const originalFallback = isPremium ? 2999 : 1499;

    const baseAmount = parseRupeeAmount(opt.discountedPrice, baseFallback);
    const originalAmount = parseRupeeAmount(opt.originalPrice, originalFallback);

    return {
      id: isPremium ? "premium" : "silver",
      role,
      name: opt.name,
      shortName: isPremium ? "Premium" : "Silver",
      originalAmount,
      baseAmount,
      originalPriceLabel: opt.originalPrice || `₹${originalAmount}`,
      basePriceLabel: opt.discountedPrice || `₹${baseAmount}`,
      discountLabel: opt.discount,
      duration: opt.duration,
      durationMonths: isPremium ? 12 : 6,
      features: Array.isArray(opt.features) ? [...opt.features] : [],
      color: opt.color,
      gradient: opt.gradient,
      recommended: isPremium,
    };
  });
};

export const getMembershipPlanByRole = (role?: string | null): MembershipPlanItem => {
  const plans = getMembershipPlans();
  const normalized = normalizeMembershipRole(role);
  return plans.find((p) => p.role === normalized) || plans[plans.length - 1];
};

export const computePromoPrice = (
  baseAmount: number,
  hasValidPromo: boolean,
  discount: number = PROMO_DISCOUNT_AMOUNT
): PromoPriceBreakdown => {
  const safeBase = Math.max(0, Number(baseAmount) || 0);
  const discountApplied = hasValidPromo ? Math.min(safeBase, Math.max(0, Number(discount) || 0)) : 0;
  return {
    originalBase: safeBase,
    discountApplied,
    finalAmount: Math.max(0, safeBase - discountApplied),
  };
};

export const normalizeMembershipRole = (rawRole?: string | null): MembershipTier => {
  const lower = String(rawRole || "").trim().toLowerCase();
  if (lower.includes("premium")) return "PremiumUser";
  if (lower.includes("silver")) return "SilverUser";
  if (lower.includes("assistance")) return "Assistance";
  return "FreeUser";
};

export const resolveMembershipStatus = (
  userProfile?: any,
  tokenFallbackRole?: string | null,
  nowMs: number = Date.now()
): ResolvedMembershipStatus => {
  const rawRole = userProfile
    ? userProfile.type_of_user || userProfile.user_role || tokenFallbackRole
    : tokenFallbackRole;

  const tier = normalizeMembershipRole(rawRole);
  const isPaidTier = tier === "SilverUser" || tier === "PremiumUser" || tier === "Assistance";

  let expiryDate: string | null = null;
  let isExpired = false;
  let daysRemaining: number | null = null;

  if (userProfile?.expiry_date) {
    const parsedExpiry = new Date(userProfile.expiry_date);
    if (!Number.isNaN(parsedExpiry.getTime())) {
      expiryDate = parsedExpiry.toISOString();
      const diffMs = parsedExpiry.getTime() - nowMs;
      if (diffMs < 0) {
        isExpired = isPaidTier;
        daysRemaining = 0;
      } else {
        daysRemaining = Math.max(1, Math.ceil(diffMs / 86_400_000));
      }
    }
  }

  const isPaidActive = isPaidTier && !isExpired;
  const isFree = !isPaidActive;

  let displayTierLabel = "Free Member";
  if (tier === "PremiumUser") displayTierLabel = isExpired ? "Premium (Expired)" : "Premium Member";
  else if (tier === "SilverUser") displayTierLabel = isExpired ? "Silver (Expired)" : "Silver Member";
  else if (tier === "Assistance") displayTierLabel = isExpired ? "Assisted (Expired)" : "Assisted Member";

  return {
    tier,
    displayTierLabel,
    isFree,
    isPaidTier,
    isPaidActive,
    isExpired,
    expiryDate,
    daysRemaining,
  };
};
