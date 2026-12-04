const mongoose = require("mongoose");
const NotificationModel = require("../../models/Notification");

const escapeRegex = (str) => String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getNotifications = async (req, res) => {
  try {
    const rawPage = parseInt(req.query.page, 10);
    const rawPageSize = parseInt(req.query.pageSize, 10);
    const page = Number.isNaN(rawPage) || rawPage < 0 ? 0 : rawPage;
    const pageSize =
      Number.isNaN(rawPageSize) || rawPageSize < 1 ? 20 : Math.min(rawPageSize, 100);

    const { category, type, status, search } = req.query;
    const filter = {};

    if (category && category !== "all") {
      filter.category = String(category).trim();
    }
    if (type && type !== "all") {
      filter.type = String(type).trim();
    }
    if (status === "unread") {
      filter.is_read = false;
    } else if (status === "read") {
      filter.is_read = true;
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { title: rx },
        { message: rx },
        { target_reg_no: rx },
        { target_name: rx },
      ];
    }

    const [notifications, totalRecords, unreadCount] = await Promise.all([
      NotificationModel.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(page * pageSize)
        .limit(pageSize)
        .lean(),
      NotificationModel.countDocuments(filter),
      NotificationModel.countDocuments({ is_read: false }),
    ]);

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
      totalRecords,
      currentPage: page,
      pageSize,
    });
  } catch (error) {
    console.error("getNotifications error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch notifications",
    });
  }
};

const getUnreadCount = async (_req, res) => {
  try {
    const unreadCount = await NotificationModel.countDocuments({ is_read: false });
    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error("getUnreadCount error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch unread notification count",
    });
  }
};

const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const readBy = req.user?.username || req.user?.email_id || req.user?.user_role || "Admin";
    const notification = await NotificationModel.findByIdAndUpdate(
      id,
      {
        $set: {
          is_read: true,
          read_at: new Date(),
          read_by: readBy,
        },
      },
      { new: true }
    ).lean();

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    const unreadCount = await NotificationModel.countDocuments({ is_read: false });
    return res.status(200).json({
      success: true,
      notification,
      unreadCount,
    });
  } catch (error) {
    console.error("markNotificationRead error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to mark notification as read",
    });
  }
};

const markAllNotificationsRead = async (req, res) => {
  try {
    const { category, type, ids } = req.body || {};
    const filter = { is_read: false };

    if (category && category !== "all") {
      filter.category = String(category).trim();
    }
    if (type && type !== "all") {
      filter.type = String(type).trim();
    }
    if (Array.isArray(ids) && ids.length > 0) {
      const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
      if (validIds.length > 0) {
        filter._id = { $in: validIds };
      }
    }

    const readBy = req.user?.username || req.user?.email_id || req.user?.user_role || "Admin";
    const result = await NotificationModel.updateMany(filter, {
      $set: {
        is_read: true,
        read_at: new Date(),
        read_by: readBy,
      },
    });

    const unreadCount = await NotificationModel.countDocuments({ is_read: false });
    return res.status(200).json({
      success: true,
      modifiedCount: result.modifiedCount || 0,
      unreadCount,
    });
  } catch (error) {
    console.error("markAllNotificationsRead error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to mark notifications as read",
    });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const deleted = await NotificationModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    const unreadCount = await NotificationModel.countDocuments({ is_read: false });
    return res.status(200).json({
      success: true,
      message: "Notification deleted",
      unreadCount,
    });
  } catch (error) {
    console.error("deleteNotification error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete notification",
    });
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
