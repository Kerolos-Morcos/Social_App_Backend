import { Router } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.js";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.js";
import validationMiddleware from "../../Middlewares/validation.middleware.js";
import CommentService from "./comment.service.js";
import CommentValidation from "./comment.validation.js";
import { Types } from "mongoose";
class CommentController {
    commentController = Router();
    commentService = new CommentService();
    commentValidation = new CommentValidation();
    constructor() {
        // Create Comment Controller
        this.commentController.post("/:postId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.commentValidation.createCommentSchema), ResponseFormatter(async (req) => {
            const parentId = req.result.parentId
                ? new Types.ObjectId(req.result.parentId)
                : null;
            const newComment = await this.commentService.createComment(new Types.ObjectId(req.result.postId), req.authUser._id, req.result.comment, parentId);
            return {
                statusCode: 201,
                message: "Comment created successfully",
                data: newComment,
            };
        }));
        // Get All Comments On Post Controller
        this.commentController.get("/post/:postId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.commentValidation.postIdSchema), ResponseFormatter(async (req) => {
            const comments = await this.commentService.getPostComments(new Types.ObjectId(req.result.postId));
            return {
                message: "Post comments retrieved successfully",
                data: comments,
            };
        }));
        // Get Single Comment Controller
        this.commentController.get("/:commentId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.commentValidation.commentIdSchema), ResponseFormatter(async (req) => {
            const comment = await this.commentService.getCommentById(new Types.ObjectId(req.result.commentId));
            return {
                message: "Comment retrieved successfully",
                data: comment,
            };
        }));
        // Update Comment Controller
        this.commentController.patch("/:commentId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.commentValidation.updateCommentSchema), ResponseFormatter(async (req) => {
            const updatedComment = await this.commentService.updateComment(new Types.ObjectId(req.result.commentId), req.authUser._id, req.result.comment);
            return {
                message: "Comment updated successfully",
                data: updatedComment,
            };
        }));
        // Delete Comment Controller
        this.commentController.delete("/:commentId", authenticationMiddleware.authenticate, validationMiddleware.validation(this.commentValidation.commentIdSchema), ResponseFormatter(async (req) => {
            const deletedComment = await this.commentService.deleteComment(new Types.ObjectId(req.result.commentId), req.authUser._id);
            return {
                message: "Comment deleted successfully",
                data: deletedComment,
            };
        }));
    }
}
export default new CommentController().commentController;
