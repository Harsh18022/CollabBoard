const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    maxlength: 5000,
    default: "",
  },
  status: {
    type: String,
    enum: ["todo", "in-progress", "done"],
    default: "todo",
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium",
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  commentCount: {
    type: Number,
    default: 0,
  },
  // A calendar day ("YYYY-MM-DD"), or "" when there is no due date
  dueDate: {
    type: String,
    match: /^\d{4}-\d{2}-\d{2}$/,
    default: "",
  },
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Board",
    required: true,
  },
  dependsOn: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
  }],
}, { timestamps: true });

module.exports = mongoose.model("Task", taskSchema);