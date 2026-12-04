const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      default: "users",
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    target_reg_no: {
      type: String,
      trim: true,
    },
    target_name: {
      type: String,
      trim: true,
    },
    actor_role: {
      type: String,
      trim: true,
    },
    actor_id: {
      type: String,
      trim: true,
    },
    action_route: {
      type: String,
      trim: true,
      default: "/admin/user-table",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    is_read: {
      type: Boolean,
      default: false,
    },
    read_at: {
      type: Date,
      default: null,
    },
    read_by: {
      type: String,
      default: null,
    },
    dedupe_key: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true, collection: "admin_notifications_tbl" }
);

NotificationSchema.index({ is_read: 1, createdAt: -1 });
NotificationSchema.index({ category: 1, is_read: 1, createdAt: -1 });
NotificationSchema.index({ type: 1, createdAt: -1 });
NotificationSchema.index({ target_reg_no: 1, createdAt: -1 });
NotificationSchema.index({ createdAt: -1 });

const NotificationModel =
  mongoose.models.admin_notifications_tbl ||
  mongoose.model("admin_notifications_tbl", NotificationSchema);

module.exports = NotificationModel;
