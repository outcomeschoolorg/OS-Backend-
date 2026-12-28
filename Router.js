const express = require('express');
const { addBlog, EditBlog, DeleteBlog, getBlog, blogDetail, uploadImage } = require('./Controller/BlogController');
const { upload } = require('./Upload');
const { eventDetail, EditEvent, DeleteEvent, getEvent, addEvent } = require('./Controller/EventController');
const { verifyUser, requireRole, authorizeRegistration } = require('./MiddleWare/MiddWare');
const { loginLimiter } = require('./MiddleWare/RateLimit');
const { userRegister, adminLogin, adminLogout, getUser, getManagement, DeleteManagement, editManagement, getStudents, deleteStudent, deleteInstructor, getInstructor, getStudentDetails, getInstructorDetails } = require('./Controller/UserController');
const { userVolunteer, getVolunteerDetails, getAllVolunteers, deleteVolunteer } = require('./Controller/VolunteerController');
const { userCareerQuiz, getCareerQuizDetails, getAllCareerQuiz, deleteCareerQuiz } = require('./Controller/CareerQuizController');
const { userContact, getContactDetails, getAllContact, deleteContact } = require('./Controller/ContactController');

const rout = express.Router();

const adminOnly = [verifyUser, requireRole("admin")];
const staffOnly = [verifyUser, requireRole("admin", "management")];

// blog
rout.post("/addBlog", staffOnly, upload.array("image"), addBlog);

rout.get("/getBlog" ,getBlog )
rout.delete("/DeleteBlog/:_id",staffOnly, DeleteBlog )
rout.patch("/editBlog/:_id",staffOnly, upload.array("image", 5) , EditBlog )
rout.get("/blogDetail/:_id", blogDetail )

rout.post("/uploadImage", staffOnly, upload.single("image"), uploadImage);



// event
rout.post("/addEvent",staffOnly, upload.array("image", 5), addEvent )
rout.get("/getEvent",  getEvent )
rout.delete("/DeleteEvent/:_id",staffOnly,  DeleteEvent )
rout.patch("/editEvent/:_id",staffOnly, upload.array("image", 5) , EditEvent )
rout.get("/eventDetail/:_id",  eventDetail )


//  
rout.post("/userRegister", authorizeRegistration, userRegister )
rout.post("/login", loginLimiter, adminLogin )
rout.post("/logout", adminLogout )
rout.get("/getUser",verifyUser ,getUser )

//getting the new adding management
rout.get("/getStudentDetails/:id", staffOnly , getStudentDetails )
rout.get("/getStudents", staffOnly ,getStudents )
rout.delete("/deleteStudent/:_id", staffOnly, deleteStudent )

rout.get("/getManagement", adminOnly ,getManagement )
rout.delete("/DeleteManagement/:_id", adminOnly, DeleteManagement )
rout.patch("/editManagement/:_id",adminOnly,  editManagement )

rout.delete("/deleteInstructor/:_id", staffOnly ,deleteInstructor )
rout.get("/getInstructor", staffOnly ,getInstructor )
rout.get("/getInstructorDetails/:id", staffOnly, getInstructorDetails )

// voloutee outcome school  userVolunteer, getVolunteerDetails, deleteVolunteer, getAllVolunteers
rout.post("/volunteers", userVolunteer )
rout.get("/getVolunteerDetails/:id", staffOnly , getVolunteerDetails )
rout.get("/getAllVolunteers", staffOnly , getAllVolunteers )
rout.delete("/deleteVolunteer/:id", staffOnly, deleteVolunteer )

// quiz user outcome school  userVolunteer, getVolunteerDetails, deleteVolunteer, getAllVolunteers
rout.post("/CareerQuiz", userCareerQuiz )
rout.get("/getCareerQuizDetails/:id", staffOnly , getCareerQuizDetails )
rout.get("/getAllCareerQuiz", staffOnly , getAllCareerQuiz )
rout.delete("/deleteCareerQuiz/:id", staffOnly, deleteCareerQuiz )

//user contact
rout.post("/contact", userContact )
rout.get("/getContactDetails/:id", staffOnly , getContactDetails )
rout.get("/getAllContact", staffOnly , getAllContact )
rout.delete("/deleteContact/:id", staffOnly, deleteContact )



module.exports = {rout}
