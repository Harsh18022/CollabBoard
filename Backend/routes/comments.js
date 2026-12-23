const express = require("express");
const { isValidObjectId } = require("mongoose");
const Comment = require("../models/Comment");
const Task = require("../models/Task");
const protect = require("../middleware/auth");
const { hasAccess } = require("../utils/boardAccess");
const { loadPage, createItem, readText } = require("../utils/feed");
const { logActivity } = require("../utils/activity");

const router = express.Router();

// The task, or null after answering the request when it can't be used
async function findTask(taskId, req, res) {
  const task = isValidObjectId(taskId) ? await Task.findById(taskId) : null;
  if (!task) {
    res.status(404).json({ message: "Task not found" });
    return null;
  }
  if (!(await hasAccess(task.boardId, req.userId))) {
    res.status(403).json({ message: "Access denied" });
    return null;
  }
  return task;
}

// GET a page of a task's comments. `?before=<comment id>` loads older ones
router.get("/task/:taskId", protect, async (req, res) => {
  try {
    const task = await findTask(req.params.taskId, req, res);
    if (!task) return;
    res.json(await loadPage(Comment, { taskId: task._id }, "author", req.query.before));
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ADD a comment to a task
router.post("/", protect, async (req, res) => {
  try {
    const task = await findTask(req.body.taskId, req, res);
    if (!task) return;
    const { text, error } = readText(req.body.text, "Write a comment first");
    if (error) return res.status(400).json({ message: error });

    const { _id: taskId, boardId, title } = task;
    const comment = await createItem(Comment, { taskId, boardId, author: req.userId, text }, "author");
    await Task.findByIdAndUpdate(taskId, { $inc: { commentCount: 1 } });

    const room = req.app.get("io").to(boardId.toString());
    room.emit("newComment", comment);
    room.emit("taskUpdated");
    await logActivity(req, boardId, { type: "commented", taskId, taskTitle: title });

    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
