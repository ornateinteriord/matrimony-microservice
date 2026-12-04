const NotificationModel = require("../models/Notification");

const TYPE_TO_CATEGORY = {
  user_registered: "users",
  user_activated: "users",
  user_upgraded: "payments",
  renewal_completed: "payments",
  qr_payment_submitted: "payments",
  cashfree_payment_received: "payments",
  image_verification_pending: "verification",
  image_verification_completed: "verification",
  promoter_registered: "promoters",
};

const formatDisplayName = (user) => {
  if (!user) return "";
  const full =
    (user.full_name || user.fullname || "").trim() ||
    `${user.first_name || ""} ${user.last_name || ""}`.trim();
  return full || user.username || user.email_id || "";
};

const resolveRegNo = (user) =>
  (user?.registration_no || user?.ref_no || "").toString().trim();

const hasNonEmptyImageUrl = (user) => {
  const candidates = [];
  if (typeof user?.image === "string") candidates.push(user.image);
  if (Array.isArray(user?.images)) {
    for (const img of user.images) {
      if (typeof img === "string") candidates.push(img);
    }
  }
  return candidates.some((val) => {
    const trimmed = val.trim();
    return Boolean(trimmed && trimmed !== "null" && trimmed !== "undefined");
  });
};

const NON_EMPTY_IMAGE_FILTER = {
  $or: [
    { image: { $exists: true, $type: "string", $nin: ["", "null", "undefined"] } },
    { "images.0": { $exists: true, $type: "string", $nin: ["", "null", "undefined"] } },
  ],
};

/**
 * Persists an admin activity notification without ever failing the caller flow.
 * Uses atomic upsert on `dedupe_key` when provided to prevent duplicates from retries/webhooks.
 */
async function createAdminNotification(payload) {
  try {
    if (!payload || !payload.type || !payload.title || !payload.message) {
      return null;
    }

    const type = String(payload.type).trim();
    const category =
      String(payload.category || TYPE_TO_CATEGORY[type] || "users").trim();

    const doc = {
      type,
      category,
      title: String(payload.title).trim(),
      message: String(payload.message).trim(),
      ...(payload.target_reg_no
        ? { target_reg_no: String(payload.target_reg_no).trim() }
        : {}),
      ...(payload.target_name
        ? { target_name: String(payload.target_name).trim() }
        : {}),
      ...(payload.actor_role
        ? { actor_role: String(payload.actor_role).trim() }
        : {}),
      ...(payload.actor_id
        ? { actor_id: String(payload.actor_id).trim() }
        : {}),
      action_route: payload.action_route || "/admin/user-table",
      metadata: payload.metadata && typeof payload.metadata === "object" ? payload.metadata : {},
      is_read: false,
      read_at: null,
      read_by: null,
    };

    const dedupeKey = payload.dedupe_key ? String(payload.dedupe_key).trim() : "";
    if (dedupeKey) {
      doc.dedupe_key = dedupeKey;
      return await NotificationModel.findOneAndUpdate(
        { dedupe_key: dedupeKey },
        { $setOnInsert: doc },
        { upsert: true, new: true }
      );
    }

    return await NotificationModel.create(doc);
  } catch (err) {
    console.warn("[Notification] Non-fatal error recording admin notification:", err.message);
    return null;
  }
}

async function notifyUserRegistered({ user, planType, source = "signup", dedupeSuffix = "" }) {
  const regNo = resolveRegNo(user);
  const name = formatDisplayName(user);
  const plan = planType || user?.type_of_user || user?.user_role || "FreeUser";
  return createAdminNotification({
    type: "user_registered",
    category: "users",
    title: "New Member Registered",
    message: `${name || regNo || "A new user"}${regNo ? ` (${regNo})` : ""} registered on the ${plan} plan.`,
    target_reg_no: regNo || undefined,
    target_name: name || undefined,
    actor_role: "User",
    actor_id: regNo || user?.username,
    action_route: "/admin/user-table",
    metadata: { plan, source, email: user?.email_id || user?.username },
    dedupe_key: dedupeSuffix
      ? `user_registered:${regNo || user?.username}:${dedupeSuffix}`
      : regNo
      ? `user_registered:${regNo}`
      : undefined,
  });
}

async function notifyUserUpgraded({
  user,
  targetRegNo,
  planType,
  amount,
  source = "admin_upgrade",
  actorRole = "Admin",
  actorId = "Admin",
  isRenewal = false,
  dedupeKey,
}) {
  const regNo = resolveRegNo(user) || targetRegNo || "";
  const name = formatDisplayName(user);
  const resolvedType = isRenewal ? "renewal_completed" : "user_upgraded";
  const amountText = Number(amount) > 0 ? ` (₹${Number(amount)})` : "";
  return createAdminNotification({
    type: resolvedType,
    category: "payments",
    title: isRenewal ? "Membership Renewed" : "Member Plan Upgraded",
    message: `${name || regNo || "Member"}${regNo ? ` (${regNo})` : ""} upgraded to ${planType || "Paid"}${amountText} via ${source}.`,
    target_reg_no: regNo || undefined,
    target_name: name || undefined,
    actor_role: actorRole,
    actor_id: actorId,
    action_route: isRenewal ? "/admin/renewals" : "/admin/userData",
    metadata: { plan: planType, amount: Number(amount) || 0, source, isRenewal },
    ...(dedupeKey ? { dedupe_key: dedupeKey } : {}),
  });
}

async function notifyImageVerificationPending({ user, imageUrl }) {
  const regNo = resolveRegNo(user);
  const name = formatDisplayName(user);
  return createAdminNotification({
    type: "image_verification_pending",
    category: "verification",
    title: "Photo Uploaded for Verification",
    message: `${name || regNo || "Member"}${regNo ? ` (${regNo})` : ""} uploaded a photo awaiting verification.`,
    target_reg_no: regNo || undefined,
    target_name: name || undefined,
    actor_role: "User",
    actor_id: regNo || user?.username,
    action_route: "/admin/imageverify",
    metadata: { image: imageUrl || user?.image || "" },
  });
}

async function notifyImageVerificationCompleted({
  user,
  status,
  actorRole = "Admin",
  actorId = "Admin",
}) {
  const regNo = resolveRegNo(user);
  const name = formatDisplayName(user);
  const normalized = String(status || "").toLowerCase().trim();
  const isApproved = normalized === "active";
  return createAdminNotification({
    type: "image_verification_completed",
    category: "verification",
    title: isApproved ? "Photo Verification Approved" : "Photo Verification Updated",
    message: `${name || regNo || "Member"}${regNo ? ` (${regNo})` : ""} photo verification set to "${normalized || "updated"}" by ${actorRole}${actorId && actorId !== actorRole ? ` (${actorId})` : ""}.`,
    target_reg_no: regNo || undefined,
    target_name: name || undefined,
    actor_role: actorRole,
    actor_id: actorId,
    action_route: "/admin/imageverify",
    metadata: { status: normalized },
  });
}

module.exports = {
  TYPE_TO_CATEGORY,
  NON_EMPTY_IMAGE_FILTER,
  formatDisplayName,
  resolveRegNo,
  hasNonEmptyImageUrl,
  createAdminNotification,
  notifyUserRegistered,
  notifyUserUpgraded,
  notifyImageVerificationPending,
  notifyImageVerificationCompleted,
};
