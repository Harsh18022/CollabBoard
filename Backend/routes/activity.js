const express = require("express");
const { isValidObjectId } = require("mongoose");
const Activity = require("../models/Activity");
const protect = require("../middleware/auth");
const { hasAccess } = require("../utils/boardAccess");
const { loadPage } = require("../utils/feed");

const router = express.Router();

// GET a page of the board's history. `?before=<activity id>` loads older lines
router.get("/board/:boardId", protect, async (req, res) => {
  try {
    const { boardId } = req.params;
    if (!isValidObjectId(boardId) || !(await hasAccess(boardId, req.userId))) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.json(await loadPage(Activity, { boardId }, "actor", req.query.before));
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
