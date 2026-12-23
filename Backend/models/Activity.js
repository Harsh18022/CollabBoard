const mongoose = require("mongoose");

// One line of a board's history. Titles and names are copied in, so the line
// still reads correctly after a task is renamed or deleted.
const activitySchema = new mongoose.Schema({
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Board",
    required: true,
  },
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  type: {
    type: String,
    enum: [
      "added", "deleted", "renamed", "moved", "assigned", "priority",
      "dueDate", "dependencies", "description", "commented", "joined", "left", "removed", "planned",
    ],
    required: true,
  },
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    default: null,
  },
  taskTitle: {
    type: String,
    default: "",
  },
  // What it changed to: a status, priority, date, new title or person's name
  value: {
    type: String,
    default: "",
  },
}, { timestamps: true });

activitySchema.index({ boardId: 1, _id: -1 });

module.exports = mongoose.model("Activity", activitySchema);
