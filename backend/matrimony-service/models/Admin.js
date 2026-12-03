const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema(
  {
    admin_id: {
      type: Number,
      required: true,
      unique: true,
      sparse: true,
    },
    ref_no: {
      type: String,
      unique: true,
      sparse: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email_id: {
      type: String,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    user_role: {
      type: String,
      required: true,
      default: 'Admin',
    },
    role: {
      type: String,
      default: 'Admin',
    },
    first_name: {
      type: String,
      default: 'Admin',
    },
    last_name: {
      type: String,
      default: '',
    },
    full_name: {
      type: String,
      default: 'Admin',
    },
    status: {
      type: String,
      default: 'active',
    },
    last_loggedin: {
      type: String,
    },
    loggedin_from: {
      type: String,
    },
    loggedin_platform: {
      type: String,
    },
  },
  { timestamps: true, collection: 'admin_tbl' }
);

AdminSchema.pre('save', function (next) {
  if (this.email && !this.username) this.username = this.email;
  if (this.username && !this.email) this.email = this.username;
  if (this.email && !this.email_id) this.email_id = this.email;
  if (this.user_role && !this.role) this.role = this.user_role;
  if (this.role && !this.user_role) this.user_role = this.role;
  if (!this.user_role) {
    this.user_role = 'Admin';
    this.role = 'Admin';
  }
  next();
});

AdminSchema.index({ email_id: 1 });
AdminSchema.index({ status: 1 });

const AdminModel = mongoose.models.admin_tbl || mongoose.model('admin_tbl', AdminSchema);
module.exports = AdminModel;
