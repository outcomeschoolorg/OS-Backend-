const mongoose = require('mongoose');
const { genSalt, hash } = require('bcrypt');

const adminOutComeSchema = new mongoose.Schema({
  fullName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    unique: true,
    trim: true,
  },
 
  password: {
    type: String,
    select: false, // never returned unless a query asks for "+password"
  },
  role: {
    type: String,
    enum: ['instructor', 'student', 'admin', 'management'],
  },
  education: {
    type: String,
    trim: true,
  },
  job: {
    type: String,
    trim: true,
  },
  hobbies: {
    type: String,
    trim: true,
  },
  currentGoal: {
    type: String,
    trim: true,
  },
  futureGoals: {
    type: String,
    trim: true,
  },
  position: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Fixed pre-save middleware
adminOutComeSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await genSalt(10);
  this.password = await hash(this.password, salt);
});

const adminOutCome = mongoose.model('adminOutCome', adminOutComeSchema);

module.exports = adminOutCome;