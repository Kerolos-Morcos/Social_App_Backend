import mongoose from "mongoose";
const postSchema = new mongoose.Schema({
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
}, {
    timestamps: true,
});
const Post = mongoose.model("Post", postSchema);
export default Post;
