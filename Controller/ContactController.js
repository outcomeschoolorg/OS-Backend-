
const mongoose = require('mongoose');
const UserContact = require('../Model/ContactModel');

const userContact = async (req, res) => {
  try {
    // Data validation
    const { 
      fullName, 
      email, 
      message
    } = req.body;

    // Check required fields
    if (!fullName || !email || !message) {
      return res.status(400).json({
        status: false,
        message: 'All fields are required',
      });
    }

    // Create new career quiz entry
    const contact = new UserContact({
      fullName,
      email,
      message
    });

    await contact.save();
    
    res.status(201).json({
      status: true,
      message: 'Contact submitted successfully',
     
    });
    
  } catch (error) {
    console.error(error);
    
    res.status(500).json({ 
      status: false,
      message: 'Server error' 
    });
  }
};

const getContactDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        status: false,
        message: "Contact ID is required",
      });
    }

    // Check if ID is valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid contact ID format",
      });
    }

    const contact = await UserContact.findById(id);

    if (!contact) {
      return res.status(404).json({
        status: false,
        message: "Contact not found",
      });
    }

    const contactData = {
      _id: contact._id,
      fullName: contact.fullName,
      email: contact.email,
      message: contact.message,
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
    };

    res.status(200).json({
      status: true,
      message: "Contact details retrieved successfully",
      data: contactData,
    });
  } catch (err) {
    console.error("Error fetching Contact details:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching contact details",
    });
  }
};

const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid contact ID format",
      });
    }

    const deletedContact = await UserContact.findByIdAndDelete(id);

    if (!deletedContact) {
      return res.status(404).json({
        status: false,
        message: "Contact not found or already deleted",
      });
    }

    res.status(200).json({
      status: true,
      message: "Contact deleted successfully",
      data: { deletedId: deletedContact._id },
    });
  } catch (error) {
    console.error("Error deleting contact:", error);
    res.status(500).json({
      status: false,
      message: "Server error while deleting contact",
    });
  }
};

const getAllContact = async (req, res) => {
  try {
    const contact = await UserContact.find()
      .select('-__v')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: true,
      count: contact.length,
      data: contact,
    });
  } catch (error) {
    console.error("Error fetching all contact:", error);
    res.status(500).json({
      status: false,
      message: "Server error while fetching contact",
    });
  }
};

module.exports = { 
  userContact, 
  getContactDetails, 
  deleteContact, 
  getAllContact  
};