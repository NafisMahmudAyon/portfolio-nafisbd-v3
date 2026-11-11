import mongoose, { Schema, model, models, type Model } from "mongoose";

/**
 * Verbatim schema port of `models/FacebookCommentReply.ts` from the legacy portfolio.
 * Collection name: `facebookcommentreplies`
 */
export interface IFacebookCommentReply {
  _id?: mongoose.Types.ObjectId;
  commentId: string;
  postId: string;
  blogPostId?: mongoose.Types.ObjectId | null;
  blogPostSlug?: string | null;
  blogPostTitle?: string | null;
  senderId?: string | null;
  senderName?: string | null;
  userComment: string;
  postContext?: string | null;
  aiPublicReply?: string | null;
  replyCommentId?: string | null;
  aiPrivateReply?: string | null;
  privateReplyMessageId?: string | null;
  privateReplyStatus: "not_sent" | "success" | "failed" | "skipped";
  privateReplyError?: string | null;
  status: "success" | "failed" | "skipped";
  error?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const FacebookCommentReplySchema = new Schema<IFacebookCommentReply>(
  {
    commentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    postId: {
      type: String,
      required: true,
      index: true,
    },
    blogPostId: {
      type: Schema.Types.ObjectId,
      ref: "BlogPost",
      index: true,
      default: null,
    },
    blogPostSlug: {
      type: String,
      default: null,
    },
    blogPostTitle: {
      type: String,
      default: null,
    },
    senderId: {
      type: String,
      default: null,
    },
    senderName: {
      type: String,
      default: null,
    },
    userComment: {
      type: String,
      required: true,
    },
    postContext: {
      type: String,
      default: null,
    },
    aiPublicReply: {
      type: String,
      default: null,
    },
    replyCommentId: {
      type: String,
      default: null,
    },
    aiPrivateReply: {
      type: String,
      default: null,
    },
    privateReplyMessageId: {
      type: String,
      default: null,
    },
    privateReplyStatus: {
      type: String,
      enum: ["not_sent", "success", "failed", "skipped"],
      default: "not_sent",
    },
    privateReplyError: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["success", "failed", "skipped"],
      default: "success",
    },
    error: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

const FacebookCommentReply: Model<IFacebookCommentReply> =
  (models.FacebookCommentReply as Model<IFacebookCommentReply> | undefined) ||
  model<IFacebookCommentReply>("FacebookCommentReply", FacebookCommentReplySchema);

export default FacebookCommentReply;
