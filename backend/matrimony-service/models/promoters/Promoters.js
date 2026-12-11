const mongoose = require("mongoose");

const PromoterDetailsSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
      sparse: true,
    },
    registration_date: {
      type: String,
    },
    promoter_name: {
      type: String,
    },
    membership_type: {
      type: String,
    },
    promoter_id: {
      type: String,
      unique: true,
      sparse: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
    },
    mobile: {
      type: String,
    },
    country: {
      type: String,
    },
    state: {
      type: String,
    },
    city: {
      type: String,
    },
    pin_code: {
      type: String,
    },
    company_name: {
      type: String,
    },
    account_number: {
      type: String,
    },
    account_status: {
      type: String,
    },
    bank_ifsc: {
      type: String,
    },
    username: {
      type: String,
    },
    password: {
      type: String,
    },
    status: {
      type: String,
      default: "pending",
    },
    KEY: {
      type: String,
    },
  },
  { timestamps: true, collection: "promoter_tbl" }
);

PromoterDetailsSchema.index({ username: 1 }, { sparse: true });
PromoterDetailsSchema.index({ status: 1 });
PromoterDetailsSchema.index({ promoter_id: 1, status: 1 });
PromoterDetailsSchema.index({ mobile: 1 }, { sparse: true });

const PromotersModel = mongoose.model("promoter_tbl", PromoterDetailsSchema);
module.exports = PromotersModel;
