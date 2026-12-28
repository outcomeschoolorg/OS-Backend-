const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const { compare } = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const adminOutCome = require("../Model/UserModel");

dotenv.config();

const buildAuthCookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 12 * 60 * 60 * 1000,
});

const MIN_PASSWORD_LENGTH = 8;
const isText = (value) => typeof value === "string" && value.trim() !== "";

const userRegister = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      role,
      education,
      job,
      hobbies,
      currentGoal,
      futureGoals,
      position,
    } = req.body;

    // Only plain strings: an object here would reach MongoDB as a query operator
    if (!isText(fullName) || !isText(email) || !validator.isEmail(email.trim())) {
      return res.status(400).json({
        status: false,
        message: "A name and a valid email are required",
      });
    }

    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        status: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      });
    }

    const existingUser = await adminOutCome.findOne({ email: email.trim() });

    if (existingUser) {
      return res.status(400).json({
        status: false,
        message: "Email already exists",
      });
    }

    // Create new user
    const user = new adminOutCome({
      fullName,
      email,
      password,
      role,
      education,
      job,
      hobbies,
      currentGoal,
      futureGoals,
      position,
    });

    await user.save();

    res.status(201).json({
      status: true,
      message: "Account created successfully",
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "Email already exists",
      });
    }
    console.error(err);
    res.status(500).json({
      status: false,
      message: "Server error",
    });
  }
};

const adminLogin = (req, res) => {
  const { email, password } = req.body || {};

  if (!isText(email) || typeof password !== "string") {
    return res.status(400).json({
      status: false,
      message: "Email and password are required",
    });
  }

  adminOutCome
    .findOne({ email: email.trim() })
    .select("+password")
    .exec()
    .then(async (data) => {
      if (data) {
        try {
          const validPassword = await compare(password, data.password);
          if (validPassword) {
            const token = jwt.sign(
              {
                email: data.email,
                _id: data._id,
              },
              process.env.JWT_SECRET,
              { expiresIn: "12h" },
            );
            data.password = "";
            res.cookie("os_token", token, buildAuthCookieOptions());
            res.status(201).json({
              token, // the portal sends this back in the Authorization header
              status: true,
              message: "Login Successful",
              data,
            });
          } else {
            res.status(401).json({
              status: false,
              message: "Email or password is incorrect",
            });
          }
        } catch (error) {
          console.error(error);
          res.status(500).json({
            status: false,
            message: "An error occurred while processing your request",
          });
        }
      } else {
        res.status(401).json({
          status: false,
          message: "Email or password is incorrect",
        });
      }
    })
    .catch((err) => {
      console.error(err);
      res.status(500).json({
        status: false,
        message: "An error occurred while processing your request",
      });
    });
};

const getUser = async (req, res) => {
  if (!req.user?._id) {
    res.send({ message: "Invalid token", status: false });
  } else {
    adminOutCome
      .findById(req.user._id)
      .then((data) => {
        res.status(200).json({
          status: true,
          data,
          message: "User profile fetched",
        });
      })
      .catch((err) => {
        res.status(200).json({
          status: false,
          message: "An error occurres when fetching user profile",
        });
        console.log(err, "Problem getting user");
      });
  }
};

const adminLogout = (req, res) => {
  const { maxAge, ...cookieOptions } = buildAuthCookieOptions();
  res.clearCookie("os_token", cookieOptions);

  res.status(200).json({
    status: true,
    message: "Logout successful",
  });
};

// admin adding management people

const getManagement = async (req, res) => {
  try {
    // Find all users where role is exactly "management"
    const data = await adminOutCome.find({ role: "management" });

    // If no users found, still return success with empty array (or you can return a custom message)
    if (data.length === 0) {
      return res.status(200).json({
        status: true,
        message: "No management users found",
        data: [],
      });
    }

    res.status(200).json({
      status: true,
      message: "Management users retrieved successfully",
      data,
    });
  } catch (err) {
    console.error("Error fetching management users:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching management users",
    });
  }
};

const DeleteManagement = (req, res) => {
  const { _id } = req.params;

  adminOutCome
    .deleteOne({ _id, role: "management" })

    .then((data) => {
      if (data.deletedCount === 0) {
        return res.status(404).json({
          status: false,
          message: "Management not found",
        });
      }

      res.status(201).json({
        status: true,
        message: "Management deleted successfully.",
        data,
      });
    })
    .catch((err) => {
      res.status(203).json({
        status: false,
        message: "Error in deleting a Management",
      });
    });
};

const getStudents = async (req, res) => {
  try {
    // Find all users where role is exactly "management"
    const data = await adminOutCome.find({ role: "student" });

    // If no users found, still return success with empty array (or you can return a custom message)
    if (data.length === 0) {
      return res.status(200).json({
        status: true,
        message: "No student users found",
        data: [],
      });
    }

    res.status(200).json({
      status: true,
      message: "Student users retrieved successfully",
      data,
    });
  } catch (err) {
    console.error("Error fetching student users:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching student users",
    });
  }
};

const getInstructor = async (req, res) => {
  try {
    // Find all users where role is exactly "management"
    const data = await adminOutCome.find({ role: "instructor" });

    // If no users found, still return success with empty array (or you can return a custom message)
    if (data.length === 0) {
      return res.status(200).json({
        status: true,
        message: "No instructor users found",
        data: [],
      });
    }

    res.status(200).json({
      status: true,
      message: "instructor users retrieved successfully",
      data,
    });
  } catch (err) {
    console.error("Error fetching instructor users:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching instructor users",
    });
  }
};

const deleteStudent = (req, res) => {
  const { _id } = req.params;

  adminOutCome
    .deleteOne({ _id, role: "student" })

    .then((data) => {
      if (data.deletedCount === 0) {
        return res.status(404).json({
          status: false,
          message: "Student not found",
        });
      }

      res.status(201).json({
        status: true,
        message: "Student deleted successfully.",
        data,
      });
    })
    .catch((err) => {
      res.status(203).json({
        status: false,
        message: "Error in deleting a Student",
      });
    });
};
const deleteInstructor = (req, res) => {
  const { _id } = req.params;

  adminOutCome
    .deleteOne({ _id, role: "instructor" })

    .then((data) => {
      if (data.deletedCount === 0) {
        return res.status(404).json({
          status: false,
          message: "Instructor not found",
        });
      }

      res.status(201).json({
        status: true,
        message: "Instructor deleted successfully.",
        data,
      });
    })
    .catch((err) => {
      res.status(203).json({
        status: false,
        message: "Error in deleting a Instructor",
      });
    });
};

const editManagement = async (req, res) => {
  try {
    const { _id } = req.params;

    const {
      fullName,
      email,
      password, // This may be empty or undefined
      role, // Keep role fixed or allow only valid ones
      education,
      job,
      hobbies,
      currentGoal,
      futureGoals,
      position,
    } = req.body;

    // Build update object — only include fields that are provided
    const updateData = {
      fullName,
      email,
      role,
      education,
      job,
      hobbies,
      currentGoal,
      futureGoals,
      position,
    };

    // Only hash and update password if it's provided and not empty
    if (password && password.trim() !== "") {
      if (password.trim().length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
          status: false,
          message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
        });
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password.trim(), salt);
      updateData.password = hashedPassword;
    }
    // If password is empty or not sent → do NOT update it (keeps old password)

    const updatedUser = await adminOutCome.findOneAndUpdate(
      { _id, role: "management" },
      updateData,
      { new: true, runValidators: true }, // Returns updated doc + validates
    );

    if (!updatedUser) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      status: true,
      message: "User updated successfully",
      // data: updatedUser, // Optional: send back updated user (avoid sending password!)
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "Email already exists",
      });
    }
    console.error("Error editing management user:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while updating the user",
    });
  }
};

const getStudentDetails = async (req, res) => {
  try {
    const { id } = req.params; // Use 'id' to match common convention and your frontend URL

    if (!id) {
      return res.status(400).json({
        status: false,
        message: "Student ID is required",
      });
    }

    // Find the student by _id (assuming your model is adminOutCome or a dedicated Student model)
    const student = await adminOutCome.findById(id);

    if (!student) {
      return res.status(404).json({
        status: false,
        message: "Student not found",
      });
    }

    // Optionally: you can filter sensitive data (e.g., don't send password)
    const studentData = {
      _id: student._id,
      fullName: student.fullName,
      email: student.email,
      username: student.username || null,
      role: student.role || "student",
      position: student.position || null,
      education: student.education || null,
      job: student.job || null,
      hobbies: student.hobbies || null,
      currentGoal: student.currentGoal || null,
      futureGoals: student.futureGoals || null,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
    };

    res.status(200).json({
      status: true,
      message: "Student details retrieved successfully",
      data: studentData,
    });
  } catch (err) {
    console.error("Error fetching student details:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching student details",
    });
  }
};

const getInstructorDetails = async (req, res) => {
  try {
    const { id } = req.params; // Use 'id' to match common convention and your frontend URL

    if (!id) {
      return res.status(203).json({
        status: false,
        message: "Student ID is required",
      });
    }

    // Find the student by _id (assuming your model is adminOutCome or a dedicated Student model)
    const instructor = await adminOutCome.findById(id);

    if (!instructor) {
      return res.status(203).json({
        status: false,
        message: "instructor not found",
      });
    }

    // Optionally: you can filter sensitive data (e.g., don't send password)
    const studentData = {
      _id: instructor._id,
      fullName: instructor.fullName,
      email: instructor.email,
      username: instructor.username || null,
      role: instructor.role || "instructor",
      position: instructor.position || null,
      education: instructor.education || null,
      job: instructor.job || null,
      hobbies: instructor.hobbies || null,
      currentGoal: instructor.currentGoal || null,
      futureGoals: instructor.futureGoals || null,
      createdAt: instructor.createdAt,
      updatedAt: instructor.updatedAt,
    };

    res.status(200).json({
      status: true,
      message: "instructor details retrieved successfully",
      data: studentData,
    });
  } catch (err) {
    console.error("Error fetching instructor details:", err);

    res.status(500).json({
      status: false,
      message: "An error occurred while fetching instructor details",
    });
  }
};

module.exports = {
  userRegister,
  adminLogin,
  adminLogout,
  getUser,
  getManagement,
  DeleteManagement,
  editManagement,
  getStudents,
  deleteStudent,
  deleteInstructor,
  getInstructor,
  getStudentDetails,
  getInstructorDetails,
};
