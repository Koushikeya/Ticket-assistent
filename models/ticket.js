import mongoose from "mongoose"

import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
    title: String,
    description: String,
    createdBy:{type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assignedTo:{type: mongoose.Schema.Types.ObjectId, ref: "User", default: null},
    priority: String,
    skillsRequired: [String],
    deadline: Date,
    helpfulNotes: String,
    cretaedAt: {type:Date, default: Date.now}


})

export default mongoose.model("Ticket", ticketSchema) 

