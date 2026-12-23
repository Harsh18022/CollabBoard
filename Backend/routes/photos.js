const express = require("express");
const Photo = require("../models/Photo");

const router = express.Router();

// Public because an <img> can't send a login token. The key can't be guessed,
// and only people who share a board with someone are given theirs.
router.get("/:key", async (req, res) => {
  try {
    const photo = await Photo.findOne({ key: String(req.params.key) });
    if (!photo) return res.status(404).json({ message: "Photo not found" });

    res.set({
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable", // a new photo gets a new key
    });
    res.send(photo.data);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
