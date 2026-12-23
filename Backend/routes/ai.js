const express = require("express");
const { isValidObjectId } = require("mongoose");
const AiUsage = require("../models/AiUsage");
const Board = require("../models/Board");
const Task = require("../models/Task");
const protect = require("../middleware/auth");
const { hasAccess } = require("../utils/boardAccess");
const { isAvailable, isDay, suggestTasks } = require("../utils/planner");

const router = express.Router();

const DAILY_LIMIT = 10; // per person; the free AI allowance is shared by everyone
const MAX_GOAL = 500;
const MAX_TITLES = 30;

// Whether to offer AI planning at all
router.get("/", protect, (req, res) => res.json({ available: isAvailable() }));

// SUGGEST tasks for a goal. Nothing is added to the board here
router.post("/plan", protect, async (req, res) => {
  try {
    if (!isAvailable()) return res.status(503).json({ message: "AI planning isn't set up yet" });

    const { boardId } = req.body;
    if (!isValidObjectId(boardId) || !(await hasAccess(boardId, req.userId))) {
      return res.status(403).json({ message: "Access denied" });
    }
    const goal = typeof req.body.goal === "string" ? req.body.goal.trim() : "";
    if (!goal) return res.status(400).json({ message: "Write what you want to get done" });
    if (goal.length > MAX_GOAL) return res.status(400).json({ message: `Keep it under ${MAX_GOAL} characters` });

    // The person's own date, so "tomorrow" means their tomorrow
    const serverDay = new Date().toISOString().slice(0, 10);
    const today = isDay(req.body.today) ? req.body.today : serverDay;

    // Counted first, so several requests at once can't pass the limit
    const key = `${req.userId}:${serverDay}`;
    const usage = await AiUsage.findOneAndUpdate({ key }, { $inc: { count: 1 } }, { upsert: true, returnDocument: "after" });
    if (usage.count > DAILY_LIMIT) {
      return res.status(429).json({ message: `You've used all ${DAILY_LIMIT} AI plans for today. Try again tomorrow.` });
    }

    const board = await Board.findById(boardId).populate("members", "role");
    const tasks = await Task.find({ boardId });
    const suggestions = await suggestTasks({
      goal,
      today,
      members: board.members.map((m) => ({ id: String(m._id), role: m.role })),
      existingTitles: tasks.filter((t) => t.status !== "done").slice(-MAX_TITLES).map((t) => t.title),
    });

    if (!suggestions) {
      await AiUsage.findOneAndUpdate({ key }, { $inc: { count: -1 } }); // a failed try isn't charged
      return res.status(502).json({ message: "The AI is busy right now. Try again in a minute, or add tasks yourself." });
    }
    res.json({ tasks: suggestions, left: DAILY_LIMIT - usage.count });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
