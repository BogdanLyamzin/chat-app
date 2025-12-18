import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Message from "./models/Message.js";
import { conversationId } from "./routes/messages.js";

export function initSocket(httpServer, { corsOrigin }) {
  const io = new Server(httpServer, {
    cors: { origin: corsOrigin, credentials: true }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token"));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload; // {id, email}
      return next();
    } catch {
      return next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const myId = socket.user.id;
    socket.join(`user:${myId}`);

    socket.on("message:send", async (payload, ack) => {
      try {
        const { to, text } = payload || {};
        if (!to || typeof text !== "string" || !text.trim()) {
          ack?.({ ok: false, error: "Invalid payload" });
          return;
        }

        const msg = await Message.create({
          from: myId,
          to,
          text: text.trim(),
          conversationId: conversationId(myId, to)
        });

        const dto = {
          id: msg._id.toString(),
          from: myId,
          to,
          text: msg.text,
          createdAt: msg.createdAt
        };

        io.to(`user:${myId}`).emit("message:new", dto);
        io.to(`user:${to}`).emit("message:new", dto);

        ack?.({ ok: true, message: dto });
      } catch {
        ack?.({ ok: false, error: "Server error" });
      }
    });
  });

  return io;
}
