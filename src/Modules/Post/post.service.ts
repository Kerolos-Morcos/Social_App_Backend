import { NotFoundException } from "../../Common/Utils/Errors/exception.error.ts";
import PostRepository from "../../DB/Repositories/post.repository.ts";
import type { Types } from "mongoose";

class PostService {
  private postRepo = new PostRepository();
  // Create Post Service
  createPost = async (issuer: Types.ObjectId, content: string) => {
    const newPost = await this.postRepo.createDocument({ issuer, content });
    return newPost;
  };

  // Get All User Posts Service
  getAllUserPosts = async (userId: Types.ObjectId) => {
    const userPosts = await this.postRepo.findAllDocuments(
      { issuer: userId },
      null,
      {
        sort: { createdAt: -1 },
        populate: {
          path: "issuer",
          select: "firstName lastName profilePicture",
        },
      },
    );

    return userPosts;
  };

  // Get Single Post By ID Service
  getPostById = async (postId: Types.ObjectId) => {
    const post = await this.postRepo.findDocumentById({
      _id: postId,
      options: {
        populate: {
          path: "issuer",
          select: "firstName lastName profilePicture",
        },
      },
    });

    if (!post) {
      throw new NotFoundException("Post not found");
    }

    return post;
  };

  // Update Post Service
  updatePost = async (
    postId: Types.ObjectId,
    userId: Types.ObjectId,
    content: string,
  ) => {
    const updatedPost = await this.postRepo.findAndUpdateDocument(
      {
        _id: postId,
        issuer: userId,
      },
      {
        content,
      },
    );

    if (!updatedPost) {
      throw new NotFoundException("Post not found");
    }

    return updatedPost;
  };

  // Delete Post Service
  deletePost = async (postId: Types.ObjectId, userId: Types.ObjectId) => {
    const deletedPost = await this.postRepo.findAndDeleteDocument({
      _id: postId,
      issuer: userId,
    });

    if (!deletedPost) {
      throw new NotFoundException("Post not found");
    }

    return deletedPost;
  };
}

export default PostService;
