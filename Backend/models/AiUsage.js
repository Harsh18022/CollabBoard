const mongoose = require("mongoose");

// How many plans a person asked for on one day. Kept in the database so the
// limit survives server restarts; old rows delete themselves.
const aiUsageSchema = new mongoose.Schema({
  key: {
    type: String, // "<user id>:<YYYY-MM-DD>"
    required: true,
    unique: true,
  },
  count: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: "2d",
  },
});

module.exports = mongoose.model("AiUsage", aiUsageSchema);
