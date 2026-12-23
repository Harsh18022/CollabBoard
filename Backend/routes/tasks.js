const express = require("express");
const { Types } = require("mongoose");
const Task = require("../models/Task");
const Comment = require("../models/Comment");
const User = require("../models/User");
const protect = require("../middleware/auth");
const { calculateLockStatus, hasCycle } = require("../utils/topoSort");
const { hasAccess } = require("../utils/boardAccess");
const { logActivity, describeChanges } = require("../utils/activity");

const router = express.Router();

const MAX_BULK = 15;
const NOT_A_MEMBER = "Pick someone who is on this board";

// Everything else on a task (its board, its comment count) is set by the server
const EDITABLE = ["title", "description", "status", "priority", "dueDate", "dependsOn", "assignee"];

function sendError(res, err) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Some of the task details aren't valid" });
  }
  res.status(500).json({ message: "Server error", error: err.message });
}

// CREATE task
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, boardId, dependsOn, priority, dueDate, assignee } = req.body;

    const allowed = await hasAccess(boardId, req.userId);
    if (!allowed) return res.status(403).json({ message: "Access denied" });

    if (assignee && !(await hasAccess(boardId, assignee))) {
      return res.status(400).json({ message: NOT_A_MEMBER });
    }

    const existingTasks = await Task.find({ boardId });
    const tempTask = { _id: "temp", dependsOn: dependsOn || [] };
    const allTasks = [...existingTasks, tempTask];

    if (dependsOn && dependsOn.length > 0 && hasCycle(allTasks)) {
      return res.status(400).json({ message: "Circular dependency detected. Cannot create task." });
    }

    const task = await Task.create({
      title,
      description,
      boardId,
      dependsOn: dependsOn || [],
      priority,
      dueDate,
      assignee,
    });

    const io = req.app.get("io");
    io.to(boardId.toString()).emit("taskUpdated");

    await logActivity(req, boardId, { type: "added", taskId: task._id, taskTitle: task.title });

    res.status(201).json(task);
  } catch (err) {
    sendError(res, err);
  }
});

// ADD several tasks at once, such as an accepted AI plan. `after` holds the
// positions of earlier tasks in the list that a task waits for
router.post("/bulk", protect, async (req, res) => {
  try {
    const { boardId, tasks } = req.body;
    if (!(await hasAccess(boardId, req.userId))) return res.status(403).json({ message: "Access denied" });
    if (!Array.isArray(tasks) || tasks.length === 0 || tasks.length > MAX_BULK) {
      return res.status(400).json({ message: `Add between 1 and ${MAX_BULK} tasks at a time` });
    }
    for (const id of new Set(tasks.map((t) => t?.assignee).filter(Boolean))) {
      if (!(await hasAccess(boardId, id))) return res.status(400).json({ message: NOT_A_MEMBER });
    }

    const ids = tasks.map(() => new Types.ObjectId());
    const rows = tasks.map((task, i) => {
      const { title, description, priority, dueDate, assignee, after = [] } = task ?? {};
      // Only earlier tasks, so a loop is impossible
      const waitsFor = Array.isArray(after) ? after.filter((p) => Number.isInteger(p) && p >= 0 && p < i) : [];
      return { _id: ids[i], boardId, title, description, priority, dueDate, assignee, dependsOn: waitsFor.map((p) => ids[p]) };
    });
    // Checks every task before saving any of them
    await Task.insertMany(rows);

    req.app.get("io").to(boardId.toString()).emit("taskUpdated");
    await logActivity(req, boardId, { type: "planned", value: String(rows.length) });
    res.status(201).json({ added: rows.length });
  } catch (err) {
    sendError(res, err);
  }
});

// GET all tasks for a board (with lock status)
router.get("/board/:boardId", protect, async (req, res) => {
  try {
    const allowed = await hasAccess(req.params.boardId, req.userId);
    if (!allowed) return res.status(403).json({ message: "Access denied" });

    const tasks = await Task.find({ boardId: req.params.boardId });
    const tasksWithLockStatus = calculateLockStatus(tasks);
    res.json(tasksWithLockStatus);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE task
router.put("/:id", protect, async (req, res) => {
  try {
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) return res.status(404).json({ message: "Task not found" });

    const allowed = await hasAccess(existingTask.boardId, req.userId);
    if (!allowed) return res.status(403).json({ message: "Access denied" });

    const changes = {};
    for (const field of EDITABLE) {
      if (field in req.body) changes[field] = req.body[field];
    }

    if (changes.assignee && !(await hasAccess(existingTask.boardId, changes.assignee))) {
      return res.status(400).json({ message: NOT_A_MEMBER });
    }

    // Reject a dependency change that would lock tasks in a loop
    if ("dependsOn" in changes) {
      if (!Array.isArray(changes.dependsOn)) {
        return res.status(400).json({ message: "Some of the task details aren't valid" });
      }
      const boardTasks = await Task.find({ boardId: existingTask.boardId });
      const updatedTasks = boardTasks.map((t) =>
        String(t._id) === String(existingTask._id) ? { _id: t._id, dependsOn: changes.dependsOn } : t
      );
      if (hasCycle(updatedTasks)) {
        return res.status(400).json({ message: "These tasks would wait for each other. Pick a different one." });
      }
    }

    const assignee = changes.assignee ? await User.findById(changes.assignee) : null;
    const history = describeChanges(existingTask, changes, assignee?.name ?? "");

    const task = await Task.findByIdAndUpdate(req.params.id, changes, {
      returnDocument: "after",
      runValidators: true,
    });

    const io = req.app.get("io");
    io.to(task.boardId.toString()).emit("taskUpdated");

    for (const entry of history) await logActivity(req, task.boardId, entry);

    res.json(task);
  } catch (err) {
    sendError(res, err);
  }
});

// DELETE task
router.delete("/:id", protect, async (req, res) => {
  try {
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) return res.status(404).json({ message: "Task not found" });

    const allowed = await hasAccess(existingTask.boardId, req.userId);
    if (!allowed) return res.status(403).json({ message: "Access denied" });

    const task = await Task.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ taskId: req.params.id });

    const io = req.app.get("io");
    io.to(task.boardId.toString()).emit("taskUpdated");

    await logActivity(req, task.boardId, { type: "deleted", taskTitle: task.title });

    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;