const express = require('express');
const { addBlog, EditBlog, DeleteBlog, getBlog, blogDetail, uploadImage } = require('./Controller/BlogController');
const { upload } = require('./Upload');
const { eventDetail, EditEvent, DeleteEvent, getEvent, addEvent } = require('./Controller/EventController');
const { verifyUser } = require('./MiddleWare/MiddWare');
const { userRegister, adminLogin, adminLogout, getUser, getManagement, DeleteManagement, editManagement, getStudents, deleteStudent, deleteInstructor, getInstructor, getStudentDetails, getInstructorDetails } = require('./Controller/UserController');
const { userVolunteer, getVolunteerDetails, getAllVolunteers, deleteVolunteer } = require('./Controller/VolunteerController');
const { userCareerQuiz, getCareerQuizDetails, getAllCareerQuiz, deleteCareerQuiz } = require('./Controller/CareerQuizController');
const { userContact, getContactDetails, getAllContact, deleteContact } = require('./Controller/ContactController');

const rout = express.Router();

// blog
rout.post("/addBlog", verifyUser, upload.array("image"), addBlog);

rout.get("/getBlog" ,getBlog )
rout.delete("/DeleteBlog/:_id",verifyUser, DeleteBlog )
rout.patch("/editBlog/:_id",verifyUser, upload.array("image", 5) , EditBlog )
rout.get("/blogDetail/:_id", blogDetail )

rout.post("/uploadImage", verifyUser, upload.single("image"), uploadImage);



// event
rout.post("/addEvent",verifyUser, upload.array("image", 5), addEvent )
rout.get("/getEvent",  getEvent )
rout.delete("/DeleteEvent/:_id",verifyUser,  DeleteEvent )
rout.patch("/editEvent/:_id",verifyUser, upload.array("image", 5) , EditEvent )
rout.get("/eventDetail/:_id",  eventDetail )


//  
rout.post("/userRegister", userRegister )
rout.post("/login", adminLogin )
rout.post("/logout", adminLogout )
rout.get("/getUser",verifyUser ,getUser )

//getting the new adding management
rout.get("/getStudentDetails/:id", verifyUser , getStudentDetails )
rout.get("/getStudents", verifyUser ,getStudents )
rout.delete("/deleteStudent/:_id", verifyUser, deleteStudent )

rout.get("/getManagement", verifyUser ,getManagement )
rout.delete("/DeleteManagement/:_id", verifyUser, DeleteManagement )
rout.patch("/editManagement/:_id",verifyUser,  editManagement )

rout.get("/deleteInstructor/:_id", verifyUser ,deleteInstructor )
rout.get("/getInstructor", verifyUser ,getInstructor )
rout.delete("/getInstructorDetails/:id", verifyUser, getInstructorDetails )

// voloutee outcome school  userVolunteer, getVolunteerDetails, deleteVolunteer, getAllVolunteers
rout.post("/volunteers", userVolunteer )
rout.get("/getVolunteerDetails/:id", verifyUser , getVolunteerDetails )
rout.get("/getAllVolunteers", verifyUser , getAllVolunteers )
rout.delete("/deleteVolunteer/:_id", verifyUser, deleteVolunteer )

// quiz user outcome school  userVolunteer, getVolunteerDetails, deleteVolunteer, getAllVolunteers
rout.post("/CareerQuiz", userCareerQuiz )
rout.get("/getCareerQuizDetails/:id", verifyUser , getCareerQuizDetails )
rout.get("/getAllCareerQuiz", verifyUser , getAllCareerQuiz )
rout.delete("/deleteCareerQuiz/:id", verifyUser, deleteCareerQuiz )

//user contact
rout.post("/contact", userContact )
rout.get("/getContactDetails/:id", verifyUser , getContactDetails )
rout.get("/getAllContact", verifyUser , getAllContact )
rout.delete("/deleteContact/:id", verifyUser, deleteContact )



module.exports = {rout}
