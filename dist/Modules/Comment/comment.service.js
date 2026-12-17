import { BadRequestException, NotFoundException, } from "../../Common/Utils/Errors/exception.error.js";
import CommentRepository from "../../DB/Repositories/comment.repository.js";
import PostRepository from "../../DB/Repositories/post.repository.js";
class CommentService {
    commentRepo = new CommentRepository();
    postRepo = new PostRepository();
    // Create Comment Service
    createComment = async (postId, commenter, comment, parentId = null) => {
        const post = await this.postRepo.findDocumentById({
            _id: postId,
        });
        if (!post) {
            throw new NotFoundException("Post not found");
        }
        if (parentId) {
            const parentComment = await this.commentRepo.findDocumentById({
                _id: parentId,
            });
            if (!parentComment) {
                throw new NotFoundException("Parent comment not found");
            }
            if (!parentComment.postId.equals(postId)) {
                throw new BadRequestException("Parent comment does not belong to this post");
            }
        }
        const newComment = await this.commentRepo.createDocument({
            postId,
            commenter,
            comment,
            parentId,
        });
        return newComment;
    };
    // Get All Post Comments Service
    getPostComments = async (postId) => {
        const post = await this.postRepo.findDocumentById({
            _id: postId,
        });
        if (!post) {
            throw new NotFoundException("Post not found");
        }
        const comments = await this.commentRepo.findAllDocuments({ postId }, null, {
            sort: { createdAt: -1 },
            populate: {
                path: "commenter",
                select: "firstName lastName profilePicture",
            },
        });
        return comments;
    };
    // Get Single Comment Service
    getCommentById = async (commentId) => {
        const comment = await this.commentRepo.findDocumentById({
            _id: commentId,
            options: {
                populate: {
                    path: "commenter",
                    select: "firstName lastName profilePicture",
                },
            },
        });
        if (!comment)
            throw new NotFoundException("Comment not found");
        return comment;
    };
    // Update Comment Service
    updateComment = async (commentId, commenterId, comment) => {
        const updatedComment = await this.commentRepo.findAndUpdateDocument({
            _id: commentId,
            commenter: commenterId,
        }, {
            comment,
        });
        if (!updatedComment) {
            throw new NotFoundException("Comment not found");
        }
        return updatedComment;
    };
    // Delete Comment Service
    deleteComment = async (commentId, userId) => {
        const comment = await this.commentRepo.findDocumentById({
            _id: commentId,
        });
        if (!comment)
            throw new NotFoundException("Comment not found");
        const isCommentOwner = comment.commenter.equals(userId);
        if (!isCommentOwner) {
            const post = await this.postRepo.findDocumentById({
                _id: comment.postId,
            });
            if (!post || !post.issuer.equals(userId))
                throw new NotFoundException("Comment Not Found");
        }
        const deletedComment = await this.commentRepo.findAndDeleteDocument({
            _id: commentId,
        });
        if (!deletedComment)
            throw new NotFoundException("Comment Not Found");
        return deletedComment;
    };
}
export default CommentService;
