const mongoose = require('mongoose');

const webEnquireSchema = new mongoose.Schema({
  lookingFor: {
    type: String,
    required: true,
  },
  age: {
    type: String,
    required: true,
  },
  caste: {
    type: String,
    required: true,
  },
  mobileNumber: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

webEnquireSchema.index({ email: 1 });
webEnquireSchema.index({ mobileNumber: 1 });
webEnquireSchema.index({ createdAt: -1 });

module.exports = mongoose.model('WebEnquire', webEnquireSchema);
