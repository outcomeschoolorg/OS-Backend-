const mongoose = require('mongoose');

const UserContactSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },

    
  },
  {
    timestamps: true, 
  }
);

const UserContact = mongoose.model('UserContact', UserContactSchema);

module.exports = UserContact;