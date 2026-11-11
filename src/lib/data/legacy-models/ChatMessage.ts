import type mongoose from "mongoose";
import { Schema, model, models, type Model } from "mongoose";

/**
 * Verbatim schema port of `models/ChatMessage.ts` from the legacy portfolio.
 * Collection name: `chatmessages`
 */
export interface IChatMessage {
  _id?: mongoose.Types.ObjectId;
  question: string;
  answer: string;
  suggestions?: number[];
  model?: string;
  createdAt?: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    suggestions: [{ type: Number }],
    model: { type: String, default: "gemini-3.8-flash" },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

const ChatMessage: Model<IChatMessage> =
  (models.ChatMessage as Model<IChatMessage> | undefined) ||
  model<IChatMessage>("ChatMessage", ChatMessageSchema);

export default ChatMessage;
