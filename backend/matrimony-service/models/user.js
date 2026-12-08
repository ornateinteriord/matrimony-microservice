const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  user_id: { type: Number, required: true, unique: true, sparse: true },
  username: { type: String, required: true, unique: true, sparse: true },
  password: { type: String, required: true },
  ref_no: { type: String, required: true, unique: true, sparse: true },
  user_role: { 
    type: String, 
    required: true,
    default: 'FreeUser'
  },
  status: { type: String, default: "Pending" },
  UpdateStatus: { type: String,default: "not updated" },
  counter: { type: Number, default: 0 },
  last_loggedin: { type: String }, 
  loggedin_from: { type: String }, // IP address
  loggedin_platform: { type: String }, // "mobile", "desktop", etc.
  mobile_no: { type: String },
  mobile_numbers: [{ type: String }],
  refered_by: { type: String },
  refered_name: { type: String },
  first_name: { type: String },
  last_name: { type: String },
  full_name: { type: String },
  fullname: { type: String },
  gender: { type: String },
  date_of_birth: { type: String },
  age: { type: Number },
  height: { type: String },
  marital_status: { type: String },
  profilefor: { type: String },
  email_id: { type: String },
  address: { type: String },
  country: { type: String },
  state: { type: String },
  city: { type: String },
  work_country: { type: String },
  occupation_country: { type: String },
  work_state: { type: String },
  work_city: { type: String },
  pincode: { type: String },
  educational_qualification: { type: String },
  occupation: { type: String },
  income_per_month: { type: String },
  mother_tounge: { type: String },
  religion: { type: String },
  caste: { type: String },
  subcaste: { type: String },
  gotra: { type: String },
  rashi: { type: String },
  registration_no: { type: String, unique: true, sparse: true },
  type_of_user: { type: String },
  image: { type: String },
  images: [{ type: String }],
  parents: [{
    relation: { type: String },
    name: { type: String },
    contact: { type: String },
    mobile_no: { type: String }
  }],
  father_contact: { type: String },
  mother_contact: { type: String },
  image_verification: { type: String, default: "pending" },
  secure_image: { type: String, default: "disable" },
  otherInfo: { type: String, default: "Pending" }
}, { timestamps: true, collection: "user_tbl", strict: false });

UserSchema.pre('save', function(next) {
  if (this.registration_no && !this.ref_no) this.ref_no = this.registration_no;
  if (this.ref_no && !this.registration_no) this.registration_no = this.ref_no;
  if (this.type_of_user && !this.user_role) this.user_role = this.type_of_user;
  if (this.user_role && !this.type_of_user) this.type_of_user = this.user_role;
  if (this.email_id && !this.username) this.username = this.email_id;
  if (this.username && !this.email_id) this.email_id = this.username;

  // Split full_name into first_name and last_name, keep full_name & fullname
  const nameToSplit = this.full_name || this.fullname;
  if (nameToSplit && typeof nameToSplit === 'string') {
    const parts = nameToSplit.trim().split(/\s+/);
    if (!this.first_name) this.first_name = parts[0] || '';
    if (!this.last_name) this.last_name = parts.slice(1).join(' ') || '';
    if (!this.full_name) this.full_name = nameToSplit.trim();
    if (!this.fullname) this.fullname = nameToSplit.trim();
  } else if (this.first_name || this.last_name) {
    const combined = `${this.first_name || ''} ${this.last_name || ''}`.trim();
    if (!this.full_name) this.full_name = combined;
    if (!this.fullname) this.fullname = combined;
  }

  // Handle multiple mobile numbers synchronization
  if (Array.isArray(this.mobile_numbers) && this.mobile_numbers.length > 0) {
    if (!this.mobile_no) this.mobile_no = this.mobile_numbers[0];
  } else if (this.mobile_no) {
    this.mobile_numbers = [this.mobile_no];
  }

  next();
});

const syncUserUpdateFields = function(next) {
  const update = this.getUpdate();
  if (!update) return next();
  const setObj = update.$set || update;
  if (setObj.user_role && !setObj.type_of_user) setObj.type_of_user = setObj.user_role;
  if (setObj.type_of_user && !setObj.user_role) setObj.user_role = setObj.type_of_user;
  if (setObj.registration_no && !setObj.ref_no) setObj.ref_no = setObj.registration_no;
  if (setObj.ref_no && !setObj.registration_no) setObj.registration_no = setObj.ref_no;
  if (setObj.email_id && !setObj.username) setObj.username = setObj.email_id;
  if (setObj.username && !setObj.email_id) setObj.email_id = setObj.username;

  const nameToSplit = setObj.full_name || setObj.fullname;
  if (nameToSplit && typeof nameToSplit === 'string') {
    const parts = nameToSplit.trim().split(/\s+/);
    if (!setObj.first_name) setObj.first_name = parts[0] || '';
    if (!setObj.last_name) setObj.last_name = parts.slice(1).join(' ') || '';
    setObj.full_name = nameToSplit.trim();
    setObj.fullname = nameToSplit.trim();
  } else if (setObj.first_name || setObj.last_name) {
    const combined = `${setObj.first_name || ''} ${setObj.last_name || ''}`.trim();
    if (!setObj.full_name) setObj.full_name = combined;
    if (!setObj.fullname) setObj.fullname = combined;
  }

  if (Array.isArray(setObj.mobile_numbers) && setObj.mobile_numbers.length > 0) {
    if (!setObj.mobile_no) setObj.mobile_no = setObj.mobile_numbers[0];
  } else if (setObj.mobile_no && !setObj.mobile_numbers) {
    setObj.mobile_numbers = [setObj.mobile_no];
  }

  next();
};

UserSchema.pre('findOneAndUpdate', syncUserUpdateFields);
UserSchema.pre('updateOne', syncUserUpdateFields);
UserSchema.pre('updateMany', syncUserUpdateFields);

UserSchema.index({ ref_no: 1 }, { unique: true, sparse: true });
UserSchema.index({ registration_no: 1 }, { unique: true, sparse: true });
UserSchema.index({ email_id: 1 });
UserSchema.index({ status: 1 });
UserSchema.index({ user_role: 1 });
UserSchema.index({ type_of_user: 1 });
UserSchema.index({ refered_by: 1 });
UserSchema.index({ refered_by: 1, status: 1 });
UserSchema.index({ image_verification: 1 });
UserSchema.index({ caste: 1 });
UserSchema.index({ gender: 1, age: 1 });
UserSchema.index({ createdAt: -1, _id: -1 });
UserSchema.index({ caste: 1, createdAt: -1, _id: -1 });
UserSchema.index({ status: 1, caste: 1, gender: 1, age: 1 });
UserSchema.index({ status: 1, user_role: 1, createdAt: -1, _id: -1 });
UserSchema.index({ status: 1, type_of_user: 1 });
UserSchema.index({ status: 1, gender: 1, createdAt: -1, _id: -1 });
UserSchema.index({ status: 1, caste: 1, gender: 1, createdAt: -1, _id: -1 });
UserSchema.index({ status: 1, image_verification: 1, createdAt: -1, _id: -1 });
UserSchema.index({ registration_no: 1, status: 1 });
UserSchema.index({ ref_no: 1, status: 1 });
UserSchema.index({ image_verification: 1, createdAt: -1, _id: -1 });
UserSchema.index({ user_role: 1, status: 1, expiry_date: 1 });
UserSchema.index({ first_name: 1 });
UserSchema.index({ last_name: 1 });
UserSchema.index({ full_name: 1 });
UserSchema.index({ city: 1, state: 1 });
UserSchema.index({ work_city: 1, work_state: 1, occupation_country: 1 });
UserSchema.index({ mobile_numbers: 1 });
UserSchema.index({ boost_profile: 1, boosted_on: -1 });
UserSchema.index(
  {
    first_name: "text",
    last_name: "text",
    full_name: "text",
    email_id: "text",
    username: "text",
    registration_no: "text",
    ref_no: "text",
    mobile_no: "text",
    city: "text",
  },
  {
    name: "user_search_text_idx",
    weights: {
      registration_no: 10,
      ref_no: 10,
      full_name: 8,
      first_name: 6,
      last_name: 6,
      email_id: 5,
      mobile_no: 5,
      city: 2,
    },
  }
);

const UserModel = mongoose.model("user_tbl", UserSchema);
module.exports = UserModel;