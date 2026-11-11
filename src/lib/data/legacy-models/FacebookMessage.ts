import type mongoose from "mongoose";
import { Schema, model, models, type Model } from "mongoose";

/**
 * Verbatim schema port of `models/FacebookMessage.ts` from the legacy portfolio.
 * Collection name: `facebookmessages`
 */
export interface IFacebookMessage {
  _id?: mongoose.Types.ObjectId;
  psid: string;
  senderName?: string | null;
  messageType: "text" | "image" | "audio" | "unknown";
  userMessage: string;
  mediaUrl?: string | null;
  aiReply: string;
  model: string;
  status: "sent" | "failed" | "skipped";
  error?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const FacebookMessageSchema = new Schema<IFacebookMessage>(
  {
    psid: {
      type: String,
      required: true,
      index: true,
    },
    senderName: {
      type: String,
      default: null,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "audio", "unknown"],
      default: "text",
    },
    userMessage: {
      type: String,
      required: true,
    },
    mediaUrl: {
      type: String,
      default: null,
    },
    aiReply: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      default: "gemini-2.5-flash",
    },
    status: {
      type: String,
      enum: ["sent", "failed", "skipped"],
      default: "sent",
    },
    error: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

const FacebookMessage: Model<IFacebookMessage> =
  (models.FacebookMessage as Model<IFacebookMessage> | undefined) ||
  model<IFacebookMessage>("FacebookMessage", FacebookMessageSchema);

export default FacebookMessage;
