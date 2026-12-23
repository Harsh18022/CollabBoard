const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Board",
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  text: {
    type: String,
    required: true,
    maxlength: 2000,
  },
}, { timestamps: true });

// Newest messages of one board, page by page
messageSchema.index({ boardId: 1, _id: -1 });

module.exports = mongoose.model("Message", messageSchema);
