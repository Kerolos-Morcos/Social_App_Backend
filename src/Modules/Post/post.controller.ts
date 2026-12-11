import { Router } from "express";
import authenticationMiddleware from "../../Middlewares/authentication.middleware.ts";
import ResponseFormatter from "../../Middlewares/response-formatter.middleware.ts";
import validationMiddleware from "../../Middlewares/validation.middleware.ts";
import type { IValidationRequest } from "../../Common/Types/interfaces.types.ts";
import type { IAuthRequest } from "../../Common/Types/interfaces.types.ts";
import PostService from "./post.service.ts";
import PostValidation from "./post.validation.ts";
import { Types } from "mongoose";

class PostController {
  public postController = Router();
  private postService = new PostService();
  private postValidation = new PostValidation();

  constructor() {
    // Add Post Controller
    this.postController.post(
      "/add-post",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.postValidation.createPostSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ content: string }>) => {
          const newPost = await this.postService.createPost(
            req.authUser!._id,
            req.result!.content,
          );
          return {
            statusCode: 201,
            message: "Post created successfully",
            data: newPost,
          };
        },
      ),
    );

    // Get All User Posts Controller
    this.postController.get(
      "/my-posts",
      authenticationMiddleware.authenticate,
      ResponseFormatter(async (req: IAuthRequest) => {
        const userPosts = await this.postService.getAllUserPosts(
          req.authUser!._id,
        );
        return {
          message: "User posts retrieved successfully",
          data: userPosts,
        };
      }),
    );

    // Get Single Post Controller
    this.postController.get(
      "/:postId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.postValidation.postIdSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ postId: string }>) => {
          const post = await this.postService.getPostById(
            new Types.ObjectId(req.result!.postId),
          );

          return {
            message: "Post retrieved successfully",
            data: post,
          };
        },
      ),
    );

    // Update Post Controller
    this.postController.patch(
      "/:postId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.postValidation.updatePostSchema),
      ResponseFormatter(
        async (
          req: IAuthRequest &
            IValidationRequest<{ postId: string; content: string }>,
        ) => {
          const updatedPost = await this.postService.updatePost(
            new Types.ObjectId(req.result!.postId),
            req.authUser!._id,
            req.body.content,
          );
          return {
            message: "Post updated successfully",
            data: updatedPost,
          };
        },
      ),
    );

    // Delete Post Controller
    this.postController.delete(
      "/:postId",
      authenticationMiddleware.authenticate,
      validationMiddleware.validation(this.postValidation.postIdSchema),
      ResponseFormatter(
        async (req: IAuthRequest & IValidationRequest<{ postId: string }>) => {
          const deletedPost = await this.postService.deletePost(
            new Types.ObjectId(req.result!.postId),
            req.authUser!._id,
          );
          return {
            message: "Post deleted successfully",
            data: deletedPost,
          };
        },
      ),
    );
  }
}

export default new PostController().postController;
