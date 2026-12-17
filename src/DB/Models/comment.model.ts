import mongoose from "mongoose";
import type { IComment } from "../../Common/Types/interfaces.types.ts";

const commentSchema = new mongoose.Schema<IComment>(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
      index: true,
    },
    commenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    comment: {
      type: String,
      required: true,
      minLength: [1, "Comment must be at least 1 character long"],
      maxLength: [500, "Comment must be at most 500 characters long"],
      trim: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      required: false,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

const Comment = mongoose.model<IComment>("Comment", commentSchema);

export default Comment;
