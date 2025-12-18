import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    conversationId: { type: String, required: true, index: true }
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
