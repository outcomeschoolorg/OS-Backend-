const mongoose = require('mongoose');

const CareerQuizSchema = new mongoose.Schema(
  {
    // Personal Information (from frontend)
    fullName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },

    // Quiz Responses (from frontend)
    challenge: {
      type: String,
    },
    goal: {
      type: String,
    },
    techComfort: {
      type: String,
    },
    timeCommitment: {
      type: String,
    },
    idealJob: {
      type: String,
    },
    age: {
      type: String, // 'yes' or 'no'
    },
  },
  {
    timestamps: true, 
  }
);

const CareerQuiz = mongoose.model('CareerQuiz', CareerQuizSchema);

module.exports = CareerQuiz;