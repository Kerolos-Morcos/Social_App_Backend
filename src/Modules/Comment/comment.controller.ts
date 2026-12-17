import { Router } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.ts";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.ts";
import validationMiddleware from "../../Middlewares/validation.middleware.ts";
import type { IValidationRequest } from "../../Common/Types/interfaces.types.ts";
import type { IAuthRequest } from "../../Common/Types/interfaces.types.ts";
import CommentService from "./comment.service.ts";
import CommentValidation from "./comment.validation.ts";
import { Types } from "mongoose";

class CommentController {
  public commentController = Router();
  private commentService = new CommentService();
  private commentValidation = new CommentValidation();

  constructor() {
    // Create Comment Controller
    this.commentController.post(
      "/:postId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(
        this.commentValidation.createCommentSchema,
      ),
      ResponseFormatter(
        async (
          req: IAuthRequest &
            IValidationRequest<{
              postId: string;
              comment: string;
              parentId?: string;
            }>,
        ) => {
          const parentId = req.result!.parentId
            ? new Types.ObjectId(req.result!.parentId)
            : null;

          const newComment = await this.commentService.createComment(
            new Types.ObjectId(req.result!.postId),
            req.authUser!._id,
            req.result!.comment,
            parentId,
          );
          return {
            statusCode: 201,
            message: "Comment created successfully",
            data: newComment,
          };
        },
      ),
    );

    // Get All Comments On Post Controller
    this.commentController.get(
      "/post/:postId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.commentValidation.postIdSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ postId: string }>) => {
          const comments = await this.commentService.getPostComments(
            new Types.ObjectId(req.result!.postId),
          );

          return {
            message: "Post comments retrieved successfully",
            data: comments,
          };
        },
      ),
    );

    // Get Single Comment Controller
    this.commentController.get(
      "/:commentId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.commentValidation.commentIdSchema),
      ResponseFormatter(
        async (
          req: IAuthRequest & IValidationRequest<{ commentId: string }>,
        ) => {
          const comment = await this.commentService.getCommentById(
            new Types.ObjectId(req.result!.commentId),
          );

          return {
            message: "Comment retrieved successfully",
            data: comment,
          };
        },
      ),
    );

    // Update Comment Controller
    this.commentController.patch(
      "/:commentId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(
        this.commentValidation.updateCommentSchema,
      ),
      ResponseFormatter(
        async (
          req: IAuthRequest &
            IValidationRequest<{ commentId: string; comment: string }>,
        ) => {
          const updatedComment = await this.commentService.updateComment(
            new Types.ObjectId(req.result!.commentId),
            req.authUser!._id,
            req.result!.comment,
          );
          return {
            message: "Comment updated successfully",
            data: updatedComment,
          };
        },
      ),
    );

    // Delete Comment Controller
    this.commentController.delete(
      "/:commentId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.commentValidation.commentIdSchema),
      ResponseFormatter(
        async (
          req: IAuthRequest & IValidationRequest<{ commentId: string }>,
        ) => {
          const deletedComment = await this.commentService.deleteComment(
            new Types.ObjectId(req.result!.commentId),
            req.authUser!._id,
          );
          return {
            message: "Comment deleted successfully",
            data: deletedComment,
          };
        },
      ),
    );
  }
}

export default new CommentController().commentController;
