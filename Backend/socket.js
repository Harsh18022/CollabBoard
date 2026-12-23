const jwt = require("jsonwebtoken");
const { hasAccess } = require("./utils/boardAccess");

// Tells everyone on a board which members have it open right now
async function sendPresence(io, boardId, leavingId) {
  const sockets = await io.in(boardId).fetchSockets();
  const online = sockets.filter((s) => s.id !== leavingId).map((s) => s.data.userId);
  io.to(boardId).emit("presence", { boardId, online: [...new Set(online)] });
}

// Live updates. Only signed-in users can connect, and a socket only joins the
// room of a board its user belongs to, because chat messages are sent there.
function setupSocket(io) {
  io.use((socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.data.userId = id;
      next();
    } catch {
      next(new Error("Not authorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("joinBoard", async (boardId) => {
      try {
        if (typeof boardId !== "string") return;
        if (!(await hasAccess(boardId, socket.data.userId))) {
          socket.emit("noAccess", boardId);
          return;
        }
        await socket.join(boardId);
        socket.emit("boardJoined", boardId);
        await sendPresence(io, boardId);
      } catch (err) {
        console.error("Failed to join board", err.message);
      }
    });

    // The socket is still in its rooms here, so leave it out of the count
    socket.on("disconnecting", () => {
      for (const room of socket.rooms) {
        if (room === socket.id) continue;
        sendPresence(io, room, socket.id).catch((err) => console.error("Failed to update presence", err.message));
      }
    });
  });
}

// Stops live updates for someone who is no longer on the board. Call it after
// the change is saved, so they can't join again in between.
async function removeFromBoard(io, boardId, userId) {
  for (const socket of await io.in(boardId).fetchSockets()) {
    if (socket.data.userId !== userId) continue;
    socket.emit("noAccess", boardId);
    socket.leave(boardId);
  }
  await sendPresence(io, boardId);
}

module.exports = { setupSocket, removeFromBoard };
