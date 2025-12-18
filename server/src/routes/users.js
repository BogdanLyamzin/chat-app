import express from "express";
import { auth } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("_id username email");
  if (!user) return res.status(404).json({ message: "Not found" });
  res.json({ id: user._id.toString(), username: user.username, email: user.email });
});

router.get("/", auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user.id } })
    .select("_id username email")
    .sort({ username: 1 });

  res.json(users.map((u) => ({ id: u._id.toString(), username: u.username, email: u.email })));
});

router.get("/:id", auth, async (req, res) => {
  const u = await User.findById(req.params.id).select("_id username email");
  if (!u) return res.status(404).json({ message: "Not found" });
  res.json({ id: u._id.toString(), username: u.username, email: u.email });
});

export default router;
