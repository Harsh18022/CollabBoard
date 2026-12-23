const jwt = require("jsonwebtoken");
const { hasAccess } = require("./utils/boardAccess");

// Live updates. Only signed-in users can connect, and a socket only joins the
// room of a board its user belongs to, because chat messages are sent there.
module.exports = function setupSocket(io) {
  io.use((socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.data.userId = id;
      next();
    } catch {
      next(new Error("Not authorized"));
    }
  });

  // Tells everyone on a board which members have it open right now
  const sendPresence = async (boardId, leavingId) => {
    const sockets = await io.in(boardId).fetchSockets();
    const online = sockets.filter((s) => s.id !== leavingId).map((s) => s.data.userId);
    io.to(boardId).emit("presence", { boardId, online: [...new Set(online)] });
  };

  io.on("connection", (socket) => {
    socket.on("joinBoard", async (boardId) => {
      try {
        if (typeof boardId !== "string" || !(await hasAccess(boardId, socket.data.userId))) return;
        await socket.join(boardId);
        socket.emit("boardJoined", boardId);
        await sendPresence(boardId);
      } catch (err) {
        console.error("Failed to join board", err.message);
      }
    });

    // The socket is still in its rooms here, so leave it out of the count
    socket.on("disconnecting", () => {
      for (const room of socket.rooms) {
        if (room !== socket.id) sendPresence(room, socket.id).catch((err) => console.error("Failed to update presence", err.message));
      }
    });
  });
};
