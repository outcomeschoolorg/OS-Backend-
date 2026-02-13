const outcomeSchoolBlog = require("../Model/BlogModel");


const addBlog = async (req, res) => {  

    const { title, blog, location, time, date } = req.body;
    
    const imageUrls = req.files.map((file) => file.path);
   
    try {
        const newBlog = await outcomeSchoolBlog.create({ title, blog, location, time, date, image:imageUrls });
        
        return res.status(201).json({
            status: true,
            message: "Blog upload successfully.",
            data: newBlog,
        });
    } catch (error) {
        console.error(error);
        return res.status(203).json({
            status: false,
            message: "Oops, Unable to upload the blog, try again later.",
        });
    }
};

const getBlog = (req, res)=>{   
    outcomeSchoolBlog.find({ })
        .then(data => {
            if (data) {
                res.status(200).send({
                    status: true,
                    message: "successful in getting Blog ",
                    data
                })
            }
        }).catch(err => {
            res.status(203).send({
                status: false,
                message: "No Blog cant be find",
            })
        })
}

const DeleteBlog = (req, res) => {
    const { _id } = req.params;

    outcomeSchoolBlog.deleteOne({ _id })

        .then(data => {
            res.status(200).json({
                status: true,
                message: "Blog deleted successfully.",
                data
            })
        })
        .catch(err => {
            res.status(200).json({
                status: false,
                message: "Error in deleting a blog",
            })
        })
}

const EditBlog =(req,res)=>{
    const { _id } = req.params;
    const { title, blog, location, time, date } = req.body;
    const imageUrls = req.files.map((file) => file.path);
   
    outcomeSchoolBlog.findByIdAndUpdate(_id,{ title, blog, location, time, date, image: imageUrls })
        .then(data => {
            res.status(201).json({
                status: true,
                message: "Blog Editing successful",
                // data

            })
        }).catch(err => {
            res.status(203).json({
                status: false,
                message: "An error in blog edting "
            })
        })
}

const blogDetail = (req, res)=>{

    const _id = req.params   

    outcomeSchoolBlog.findOne({_id })
        .then(data => {
            if (data) {
                res.status(200).send({
                    status: true,
                    message: "Successful in getting Blog Details ",
                    data
                })
            }
        }).catch(err => {
            res.status(200).send({
                status: false,
                message: "Failed in gettings Blog Details",
            })
        })
}

module.exports = {addBlog, getBlog, DeleteBlog, EditBlog, blogDetail}