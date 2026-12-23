const crypto = require("crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Board = require("../models/Board");
const Photo = require("../models/Photo");
const protect = require("../middleware/auth");
const { startAttempt, clearAttempts, sendTooMany } = require("../utils/attempts");

const router = express.Router();

const LIMITS = { name: 60, role: 60, bio: 300 };
const PHOTO_LIMIT = "200kb"; // the browser shrinks photos far below this first
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72; // bcrypt ignores anything longer

const profileOf = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  bio: user.bio,
  photo: user.photo,
});

// Saves the change, then has every board this person is on reload its members
async function updateProfile(req, changes) {
  const user = await User.findByIdAndUpdate(req.userId, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  const io = req.app.get("io");
  for (const board of await Board.find({ members: req.userId })) {
    io.to(board._id.toString()).emit("boardUpdated");
  }
  return user;
}

// Every route below works on the signed-in person's own account
router.use("/me", protect, async (req, res, next) => {
  try {
    req.user = await User.findById(req.userId);
    if (!req.user) return res.status(401).json({ message: "Not authorized" });
    next();
  } catch (err) {
    next(err);
  }
});

router.get("/me", (req, res) => res.json(profileOf(req.user)));

router.put("/me", async (req, res, next) => {
  try {
    const changes = {};
    for (const [field, limit] of Object.entries(LIMITS)) {
      if (!(field in req.body)) continue;
      const value = typeof req.body[field] === "string" ? req.body[field].trim() : null;
      if (value === null || value.length > limit) {
        return res.status(400).json({ message: `Keep your ${field} under ${limit} characters` });
      }
      changes[field] = value;
    }
    if (changes.name === "") return res.status(400).json({ message: "Enter your name" });

    res.json(profileOf(await updateProfile(req, changes)));
  } catch (err) {
    next(err);
  }
});

router.put("/me/photo", express.raw({ type: "image/jpeg", limit: PHOTO_LIMIT }), async (req, res, next) => {
  try {
    const isJpeg = Buffer.isBuffer(req.body) && req.body.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    if (!isJpeg) return res.status(400).json({ message: "Upload a photo" });

    const key = crypto.randomBytes(16).toString("hex");
    await Photo.create({ key, user: req.userId, data: req.body });
    const user = await updateProfile(req, { photo: key });
    if (req.user.photo) await Photo.deleteOne({ key: req.user.photo });
    res.json(profileOf(user));
  } catch (err) {
    next(err);
  }
});

router.delete("/me/photo", async (req, res, next) => {
  try {
    const user = await updateProfile(req, { photo: "" });
    if (req.user.photo) await Photo.deleteOne({ key: req.user.photo });
    res.json(profileOf(user));
  } catch (err) {
    next(err);
  }
});

router.put("/me/password", async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const key = `password:${req.userId}`;
    const wait = startAttempt(key);
    if (wait) return sendTooMany(res, wait);

    if (typeof currentPassword !== "string" || !(await bcrypt.compare(currentPassword, req.user.password))) {
      return res.status(400).json({ message: "Your current password isn't right" });
    }
    clearAttempts(key);
    if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD) {
      return res.status(400).json({ message: `Use at least ${MIN_PASSWORD} characters for the new password` });
    }
    if (Buffer.byteLength(newPassword) > MAX_PASSWORD) {
      return res.status(400).json({ message: "That password is too long" });
    }
    await User.findByIdAndUpdate(req.userId, { password: await bcrypt.hash(newPassword, 10) });
    res.json({ message: "Password changed" });
  } catch (err) {
    next(err);
  }
});

router.use((err, req, res, next) => {
  if (err.status === 413) return res.status(413).json({ message: "That photo is too large" });
  res.status(500).json({ message: "Server error", error: err.message });
});

module.exports = router;
