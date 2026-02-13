const mongoose  = require('mongoose');

const outcomeSchoolBlogSchema = mongoose.Schema({
    
    title: String,
    blog: String,
    location: String,
    time: String,
    date: String,
    image: [{ type: String }],

}, {timestamps:true})

const outcomeSchoolBlog = mongoose.model("outcomeSchoolBlog", outcomeSchoolBlogSchema);

module.exports = outcomeSchoolBlog