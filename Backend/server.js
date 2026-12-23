const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const { setupSocket } = require("./socket");

require("dotenv").config();

const app = express();

// Production frontend + local Vite dev server
const allowedOrigins = [
  "https://collab-board-sigma.vercel.app",
  "http://localhost:5173",
];

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: allowedOrigins },
});

app.set("io", io);

setupSocket(io);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const authRoutes = require("./routes/auth");
const boardRoutes = require("./routes/boards");
const taskRoutes = require("./routes/tasks");
const messageRoutes = require("./routes/messages");
const commentRoutes = require("./routes/comments");
const activityRoutes = require("./routes/activity");
const userRoutes = require("./routes/users");
const photoRoutes = require("./routes/photos");
const aiRoutes = require("./routes/ai");
const protect = require("./middleware/auth");

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/users", userRoutes);
app.use("/api/photos", photoRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/protected-test", protect, (req, res) => {
  res.json({ message: "You are authenticated!", userId: req.userId });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));