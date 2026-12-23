const Board = require("../models/Board");

// True when the user owns the board or is a member of it
async function hasAccess(boardId, userId) {
  const board = await Board.findById(boardId);
  if (!board) return false;
  return (
    board.owner.toString() === userId ||
    board.members.some((m) => m.toString() === userId)
  );
}

module.exports = { hasAccess };
