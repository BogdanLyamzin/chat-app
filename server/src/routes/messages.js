import express from "express";
import { auth } from "../middleware/auth.js";
import Message from "../models/Message.js";

const router = express.Router();

export function conversationId(a, b) {
  return [a, b].sort().join(":");
}

router.get("/with/:userId", auth, async (req, res) => {
  const me = req.user.id;
  const other = req.params.userId;
  const convId = conversationId(me, other);

  const messages = await Message.find({ conversationId: convId }).sort({ createdAt: 1 }).limit(500).lean();

  res.json(
    messages.map((m) => ({
      id: m._id.toString(),
      from: m.from.toString(),
      to: m.to.toString(),
      text: m.text,
      createdAt: m.createdAt
    }))
  );
});

export default router;
