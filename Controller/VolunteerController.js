const mongoose = require("mongoose");
const Volunteer = require("../Model/VolunteerModel");


const userVolunteer = async (req, res) => {
  try {
    const {
      fullName,
      preferredName,
      pronouns,
      email,
      volunteeringType,
      recommendedProgram,
      languages,
      expertise,
      portfolio,
    } = req.body || {};

    if (typeof fullName !== 'string' || !fullName.trim() || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        status: false,
        message: 'Full name and email are required',
      });
    }

    const volunteer = new Volunteer({
      fullName,
      preferredName,
      pronouns,
      email,
      volunteeringType,
      recommendedProgram,
      languages,
      expertise,
      portfolio,
    });
    await volunteer.save();
    res.status(201).json({
        status  : true,
        message: 'Volunteer application submitted successfully',
        //   id: volunteer._id,
    });
} catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
        return res.status(400).json({
          status : false,
        message: 'Validation failed',
        errors: error.errors,
      });
    }
    if (error.code === 11000) {
      return res.status(409).json({ status: false, message: 'This email is already registered' });
    }
    res.status(500).json({ status: false, message: 'Server error' });
  }
};

const getVolunteerDetails = async (req, res) => {
  try {
    const { id } = req.params; // Use 'id' to match common convention and your frontend URL

    if (!id) {
      return res.status(400).json({
        status: false,
        message: "Volunteer ID is required",
      });
    }

    // Find the student by _id (assuming your model is adminOutCome or a dedicated Student model)
    const volunteer = await Volunteer.findById(id);

    if (!volunteer) {
      return res.status(404).json({
        status: false,
        message: "Volunteer not found",
      });
    }

    const volunteerData = {
      _id: volunteer._id,
      fullName: volunteer.fullName,
      preferredName: volunteer.preferredName,
      pronouns: volunteer.pronouns,
      email: volunteer.email,
      volunteeringType: volunteer.volunteeringType,
      recommendedProgram: volunteer.recommendedProgram,
      languages: volunteer.languages,
      expertise: volunteer.expertise,
      portfolio: volunteer.portfolio,
      status: volunteer.status,
      createdAt: volunteer.createdAt,
      updatedAt: volunteer.updatedAt,
    };

    res.status(200).json({
      status: true,
      message: "Volunteer details retrieved successfully",
      data: volunteerData,
    });
  } catch (err) {
    console.error("Error fetching volunteer details:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching volunteer details",
    });
  }
};




// Delete a volunteer by ID
const deleteVolunteer = async (req, res) => {
  try {
    const { id } = req.params; // better to use id instead of _id in URL

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid volunteer ID format",
      });
    }

    const deletedVolunteer = await Volunteer.findByIdAndDelete(id);

    if (!deletedVolunteer) {
      return res.status(404).json({
        status: false,
        message: "Volunteer not found or already deleted",
      });
    }

    res.status(200).json({
      status: true,
      message: "Volunteer deleted successfully",
      data: { deletedId: deletedVolunteer._id },
    });
  } catch (error) {
    console.error("Error deleting volunteer:", error);
    res.status(500).json({
      status: false,
      message: "Server error while deleting volunteer",
    });
  }
};

// Optional: Get all volunteers (for admin dashboard)
const getAllVolunteers = async (req, res) => {
  try {
    const volunteers = await Volunteer.find()
      .select('-__v') // exclude version key
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      status: true,
      count: volunteers.length,
      data: volunteers,
    });
  } catch (error) {
    console.error("Error fetching all volunteers:", error);
    res.status(500).json({
      status: false,
      message: "Server error while fetching volunteers",
    });
  }
};

module.exports = { userVolunteer, getVolunteerDetails, deleteVolunteer, getAllVolunteers  }