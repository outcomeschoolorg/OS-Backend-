// models/Volunteer.js
const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema(
  {
    // Personal info
    fullName: {
      type: String,
      trim: true,
    },
    preferredName: {
      type: String,
      trim: true,
    },
    pronouns: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      unique: true, // prevent duplicate applications from same email
      trim: true,
    },

    // Volunteering preferences
    volunteeringType: {
      type: String,
    },

    recommendedProgram: {
      type: String,
    },

    // Multi-select fields (arrays)
    languages: {
      type: [String],
    },

    expertise: {
      type: [String],
    },

    // Optional
    portfolio: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true, // automatically adds createdAt & updatedAt
  }
);


const Volunteer = mongoose.model('Volunteer', volunteerSchema);

module.exports = Volunteer;