const mongoose = require("mongoose");

// A profile photo. It is stored here because files saved on the server are
// lost when the host restarts it. `key` is random and is the photo's address.
const photoSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  data: {
    type: Buffer,
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model("Photo", photoSchema);
