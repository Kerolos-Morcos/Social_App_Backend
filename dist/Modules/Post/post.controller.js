import { Router } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
import PostService from "./post.service.js";
import PostValidation from "./post.validation.js";
import { Types } from "mongoose";
class PostController {
    postController = Router();
    postService = new PostService();
    postValidation = new PostValidation();
    constructor() {
        // Add Post Controller
        this.postController.post("/add-post", authenticationMiddleware.authenticate, validationMiddleware.validation(this.postValidation.createPostSchema), ResponseFormatter(async (req) => {
            const newPost = await this.postService.createPost(req.authUser._id, req.result.content);
            return {
                statusCode: 201,
                message: "Post created successfully",
                data: newPost,
            };
        }));
        // Get All User Posts Controller
        this.postController.get("/my-posts", authenticationMiddleware.authenticate, ResponseFormatter(async (req) => {
            const userPosts = await this.postService.getAllUserPosts(req.authUser._id);
            return {
                message: "User posts retrieved successfully",
                data: userPosts,
            };
        }));
        // Get Single Post Controller
        this.postController.get("/:postId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.postValidation.postIdSchema), ResponseFormatter(async (req) => {
            const post = await this.postService.getPostById(new Types.ObjectId(req.result.postId));
            return {
                message: "Post retrieved successfully",
                data: post,
            };
        }));
        // Update Post Controller
        this.postController.patch("/:postId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.postValidation.updatePostSchema), ResponseFormatter(async (req) => {
            const updatedPost = await this.postService.updatePost(new Types.ObjectId(req.result.postId), req.authUser._id, req.body.content);
            return {
                message: "Post updated successfully",
                data: updatedPost,
            };
        }));
        // Delete Post Controller
        this.postController.delete("/:postId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.postValidation.postIdSchema), ResponseFormatter(async (req) => {
            const deletedPost = await this.postService.deletePost(new Types.ObjectId(req.result.postId), req.authUser._id);
            return {
                message: "Post deleted successfully",
                data: deletedPost,
            };
        }));
    }
}
export default new PostController().postController;
