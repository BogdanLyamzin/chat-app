import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import usersRoutes from "./routes/users.js";
import messagesRoutes from "./routes/messages.js";
import { initSocket } from "./socket.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/messages", messagesRoutes);

const server = http.createServer(app);
initSocket(server, { corsOrigin: process.env.CLIENT_ORIGIN });

await connectDB(process.env.MONGO_URI);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`✅ Server listening on :${PORT}`));
