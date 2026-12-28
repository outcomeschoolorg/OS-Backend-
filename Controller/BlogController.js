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

// const EditBlog =(req,res)=>{
//     const { _id } = req.params;
//     const { title, blog, location, time, date } = req.body;
//     const imageUrls = req.files.map((file) => file.path);
   
//     outcomeSchoolBlog.findByIdAndUpdate(_id,{ title, blog, location, time, date, image: imageUrls })
//         .then(data => {
//             res.status(201).json({
//                 status: true,
//                 message: "Blog Editing successful",
//             })
//         }).catch(err => {
//             res.status(203).json({
//                 status: false,
//                 message: "An error in blog edting "
//             })
//         })
// }

const EditBlog = async (req, res) => {
    const { _id } = req.params;
    const { title, blog, location, time, date, existingImages } = req.body;
    
    try {
        // Get existing blog to merge images
        const existingBlog = await outcomeSchoolBlog.findById(_id);
        
        if (!existingBlog) {
            return res.status(404).json({
                status: false,
                message: "Blog not found",
            });
        }

        // Handle new uploaded images
        const newImageUrls = req.files ? req.files.map((file) => file.path) : [];
        
        // Parse existing images from request (if any)
        let existingImageUrls = [];
        if (existingImages) {
            existingImageUrls = typeof existingImages === 'string' 
                ? JSON.parse(existingImages) 
                : existingImages;
        }
        
        // Combine existing and new images
        let allImages = [...existingImageUrls, ...newImageUrls];

        // Nothing sent about images: keep the ones already saved
        if (!existingImages && newImageUrls.length === 0) {
            allImages = existingBlog.image;
        }

        await outcomeSchoolBlog.findByIdAndUpdate(_id, { 
            title, 
            blog, 
            location, 
            time, 
            date, 
            image: allImages 
        });

        res.status(200).json({
            status: true,
            message: "Blog updated successfully",
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: false,
            message: "Error in blog editing"
        });
    }
};

const blogDetail = (req, res)=>{

    const { _id } = req.params;

    outcomeSchoolBlog.findById(_id)
        .then(data => {
            if (data) {
                res.status(200).send({
                    status: true,
                    message: "Successful in getting Blog Details ",
                    data
                })
            } else {
                res.status(404).send({
                    status: false,
                    message: "Blog not found",
                })
            }
        }).catch(err => {
            res.status(200).send({
                status: false,
                message: "Failed in gettings Blog Details",
            })
        })
}

const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                status: false,
                message: "No image uploaded"
            });
        }

        // req.file.path contains the Cloudinary URL
        const imageUrl = req.file.path;

        res.status(200).json({
            status: true,
            url: imageUrl,
            message: "Image uploaded successfully"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            status: false,
            message: "Failed to upload image"
        });
    }
};

module.exports = {addBlog, getBlog, DeleteBlog, EditBlog, blogDetail, uploadImage}