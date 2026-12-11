import mongoose from "mongoose";
import type { IPost } from "../../Common/Types/interfaces.types.ts";

const postSchema = new mongoose.Schema<IPost>(
  {
    issuer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      minLength: [1, "Content must be at least 1 character long"],
      maxLength: [500, "Content must be at most 500 characters long"],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

const Post = mongoose.model<IPost>("Post", postSchema);

export default Post;
