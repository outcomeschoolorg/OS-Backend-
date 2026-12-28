const outcomeSchoolEvent = require("../Model/EventModel");

const addEvent = async (req, res) => {  

    const { title, blog, location, time, date } = req.body;

    
    const imageUrls = req.files.map((file) => file.path);
   
    try {
        const newEvent = await outcomeSchoolEvent.create({ title, blog, location, time, date, image:imageUrls });
        
        
        return res.status(201).json({
            status: true,
            message: "Event upload successfully.",
            data: newEvent,
        });
    } catch (error) {
        console.error(error);
        return res.status(203).json({
            status: false,
            message: "Oops, Unable to upload the event, try again later.",
        });
    }
};

const getEvent = (req, res)=>{   
    outcomeSchoolEvent.find({ })
        .then(data => {
            if (data) {
                res.status(200).send({
                    status: true,
                    message: "successful in getting Events ",
                    data
                })
            }
        }).catch(err => {
            res.status(203).send({
                status: false,
                message: "No Event can't be find",
            })
        })
}

const DeleteEvent = (req, res) => {
    const { _id } = req.params;

    outcomeSchoolEvent.deleteOne({ _id })

        .then(data => {
            res.status(200).json({
                status: true,
                message: "Event deleted successfully.",
                data
            })
        })
        .catch(err => {
            res.status(200).json({
                status: false,
                message: "Error in deleting a Event",
            })
        })
}

const EditEvent =(req,res)=>{
    const { _id } = req.params;
    const { title, blog, location, time, date } = req.body;
    const imageUrls = (req.files || []).map((file) => file.path);
    const update = { title, blog, location, time, date };

    // Without new uploads, keep the images already saved
    if (imageUrls.length > 0) update.image = imageUrls;

    outcomeSchoolEvent.findByIdAndUpdate(_id, update)
        .then(data => {
            if (!data) {
                return res.status(404).json({
                    status: false,
                    message: "Event not found",
                })
            }

            res.status(201).json({
                status: true,
                message: "Event Editing successful",
                // data

            })
        }).catch(err => {
            res.status(203).json({
                status: false,
                message: "An error in event edting "
            })
        })
}

const eventDetail = (req, res)=>{

    const { _id } = req.params;

    outcomeSchoolEvent.findById(_id)
        .then(data => {
            if (data) {
                res.status(200).send({
                    status: true,
                    message: "Successful in getting Event Details ",
                    data
                })
            } else {
                res.status(404).send({
                    status: false,
                    message: "Event not found",
                })
            }
        }).catch(err => {
            res.status(200).send({
                status: false,
                message: "Failed in gettings Event Details",
            })
        })
}

module.exports = {addEvent, getEvent, DeleteEvent, EditEvent, eventDetail}