require("dotenv").config();
const fs = require("fs");
const path = require("path");
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const chatSocket = require("./sockets/chatSocket");

const app = express();
const server = http.createServer(app);
const uploadDir = process.env.UPLOAD_DIR || "uploads";

fs.mkdirSync(path.resolve(uploadDir), { recursive: true });

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
  }
});

app.set("io", io);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(`/${uploadDir}`, express.static(path.resolve(uploadDir)));

app.get("/health", (req, res) => res.json({ status: "ok", service: "WorkNoon Chat API" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/conversations", require("./routes/conversationRoutes"));
app.use("/api/messages", require("./routes/messageRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/widget", require("./routes/widgetRoutes"));
app.use(errorHandler);

chatSocket(io);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => server.listen(PORT, () => console.log(`WorkNoon Chat API running on ${PORT}`)))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
