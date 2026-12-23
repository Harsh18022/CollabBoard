const express = require("express");
const { isValidObjectId } = require("mongoose");
const Message = require("../models/Message");
const protect = require("../middleware/auth");
const { hasAccess } = require("../utils/boardAccess");
const { loadPage, createItem, readText } = require("../utils/feed");

const router = express.Router();

// GET a page of messages. `?before=<message id>` loads older ones
router.get("/board/:boardId", protect, async (req, res) => {
  try {
    const { boardId } = req.params;
    if (!isValidObjectId(boardId) || !(await hasAccess(boardId, req.userId))) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.json(await loadPage(Message, { boardId }, "sender", req.query.before));
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// SEND a message to everyone on the board
router.post("/", protect, async (req, res) => {
  try {
    const { boardId } = req.body;
    if (!isValidObjectId(boardId) || !(await hasAccess(boardId, req.userId))) {
      return res.status(403).json({ message: "Access denied" });
    }
    const { text, error } = readText(req.body.text, "Write a message first");
    if (error) return res.status(400).json({ message: error });

    const message = await createItem(Message, { boardId, sender: req.userId, text }, "sender");
    req.app.get("io").to(boardId.toString()).emit("newMessage", message);
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
