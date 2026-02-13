const mongoose  = require('mongoose');

const outcomeSchoolEventSchema = mongoose.Schema({
    
    title: String,
    blog: String,
    location: String,
    time: String,
    date: String,
    image: [{ type: String }],

}, {timestamps:true})

const outcomeSchoolEvent = mongoose.model("outcomeSchoolEvent", outcomeSchoolEventSchema);

module.exports = outcomeSchoolEvent