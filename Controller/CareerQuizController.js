const CareerQuiz = require("../Model/CareerQuizModel");
const mongoose = require('mongoose');

const userCareerQuiz = async (req, res) => {
  try {
    // Data validation
    const { 
      fullName, 
      email, 
      phoneNumber, 
      challenge, 
      goal, 
      techComfort, 
      timeCommitment, 
      idealJob, 
      age 
    } = req.body;

    // Check required fields
    if (!fullName || !email || !phoneNumber || !challenge || !goal || 
        !techComfort || !timeCommitment || !idealJob || !age) {
      return res.status(400).json({
        status: false,
        message: 'All fields are required',
      });
    }

    // Validate age
    if (!['yes', 'no'].includes(age)) {
      return res.status(400).json({
        status: false,
        message: 'Age must be "yes" or "no"',
      });
    }

    // Create new career quiz entry
    const careerQuiz = new CareerQuiz({
      fullName,
      email,
      phoneNumber,
      challenge,
      goal,
      techComfort,
      timeCommitment,
      idealJob,
      age
    });

    await careerQuiz.save();
    
    res.status(201).json({
      status: true,
      message: 'Career quiz submitted successfully',
      data: {
        id: careerQuiz._id,
        fullName: careerQuiz.fullName,
        email: careerQuiz.email,
        createdAt: careerQuiz.createdAt
      }
    });
    
  } catch (error) {
    console.error(error);
    
    // Handle duplicate email
    if (error.code === 11000) {
      return res.status(409).json({ 
        status: false,
        message: 'This email is already registered' 
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        status: false,
        message: 'Validation failed',
        errors: error.errors,
      });
    }
    
    // Handle other errors
    res.status(500).json({ 
      status: false,
      message: 'Server error' 
    });
  }
};

const getCareerQuizDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        status: false,
        message: "Career quiz ID is required",
      });
    }

    // Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid career quiz ID format",
      });
    }

    const careerQuiz = await CareerQuiz.findById(id);

    if (!careerQuiz) {
      return res.status(404).json({
        status: false,
        message: "Career quiz not found",
      });
    }

    const careerQuizData = {
      _id: careerQuiz._id,
      fullName: careerQuiz.fullName,
      email: careerQuiz.email,
      phoneNumber: careerQuiz.phoneNumber,
      challenge: careerQuiz.challenge,
      goal: careerQuiz.goal,
      techComfort: careerQuiz.techComfort,
      timeCommitment: careerQuiz.timeCommitment,
      idealJob: careerQuiz.idealJob,
      age: careerQuiz.age,
      createdAt: careerQuiz.createdAt,
      updatedAt: careerQuiz.updatedAt,
    };

    res.status(200).json({
      status: true,
      message: "Career quiz details retrieved successfully",
      data: careerQuizData,
    });
  } catch (err) {
    console.error("Error fetching career quiz details:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching career quiz details",
    });
  }
};

const deleteCareerQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid career quiz ID format",
      });
    }

    const deletedCareerQuiz = await CareerQuiz.findByIdAndDelete(id);

    if (!deletedCareerQuiz) {
      return res.status(404).json({
        status: false,
        message: "Career quiz not found or already deleted",
      });
    }

    res.status(200).json({
      status: true,
      message: "Career quiz deleted successfully",
      data: { deletedId: deletedCareerQuiz._id },
    });
  } catch (error) {
    console.error("Error deleting career quiz:", error);
    res.status(500).json({
      status: false,
      message: "Server error while deleting career quiz",
    });
  }
};

const getAllCareerQuiz = async (req, res) => {
  try {
    const careerQuizzes = await CareerQuiz.find()
      .select('-__v')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: true,
      count: careerQuizzes.length,
      data: careerQuizzes,
    });
  } catch (error) {
    console.error("Error fetching all career quizzes:", error);
    res.status(500).json({
      status: false,
      message: "Server error while fetching career quizzes",
    });
  }
};

module.exports = { 
  userCareerQuiz, 
  getCareerQuizDetails, 
  deleteCareerQuiz, 
  getAllCareerQuiz  
};