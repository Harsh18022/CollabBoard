// Demo server: the real routes and live sync, with sample data kept in memory.
// It never connects to MongoDB, and takes only GROQ_API_KEY from .env, so AI
// planning works here too. Restarting resets everything.
//
//   npm run demo      (sign-in details: demo/demo-users.json)
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const models = require("./memoryModels");

const PORT = 5000;
const FRONTEND = "http://localhost:5173";

const envFile = path.join(__dirname, "..", ".env");
if (fs.existsSync(envFile)) {
  const { GROQ_API_KEY } = dotenv.parse(fs.readFileSync(envFile));
  if (GROQ_API_KEY) process.env.GROQ_API_KEY = GROQ_API_KEY;
}

process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");

// Give the routes the in-memory models. This must run before they are loaded.
for (const [name, model] of Object.entries(models)) {
  const file = require.resolve(`../models/${name}`);
  require.cache[file] = { id: file, filename: file, loaded: true, exports: model };
}

const app = express();
app.use(cors({ origin: FRONTEND }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: FRONTEND } });
app.set("io", io);
require("../socket").setupSocket(io);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("../routes/auth"));
app.use("/api/boards", require("../routes/boards"));
app.use("/api/tasks", require("../routes/tasks"));
app.use("/api/messages", require("../routes/messages"));
app.use("/api/comments", require("../routes/comments"));
app.use("/api/activity", require("../routes/activity"));
app.use("/api/users", require("../routes/users"));
app.use("/api/photos", require("../routes/photos"));
app.use("/api/ai", require("../routes/ai"));

server.on("error", (err) => {
  if (err.code !== "EADDRINUSE") throw err;
  console.error(`Port ${PORT} is busy. Stop the other backend, then run the demo again.`);
  process.exit(1);
});

require("./seed")().then(() => {
  // Local machine only
  server.listen(PORT, "127.0.0.1", () => {
    console.log("Demo backend is running with sample data (no database).");
    console.log(`Open ${FRONTEND}/login and use an account from demo/demo-users.json`);
  });
});
