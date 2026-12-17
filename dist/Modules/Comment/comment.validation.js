import { z } from "zod";
class CommentValidation {
    // Create Comment Validation
    createCommentSchema = z.strictObject({
        postId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Post ID",
        }),
        comment: z
            .string()
            .trim()
            .min(1, { message: "Comment must be at least 1 character long" })
            .max(500, { message: "Comment must be at most 500 characters long" }),
        parentId: z
            .string()
            .regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Parent Comment ID",
        })
            .optional(),
    });
    // Get Post Comments Validation
    postIdSchema = z.strictObject({
        postId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Post ID",
        }),
    });
    // Get Single Comment & Delete Comment Validation
    commentIdSchema = z.strictObject({
        commentId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Comment ID",
        }),
    });
    // Update Comment Validation
    updateCommentSchema = z.strictObject({
        commentId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid Comment ID",
        }),
        comment: z
            .string()
            .trim()
            .min(1, {
            message: "Comment must be at least 1 character long",
        })
            .max(500, {
            message: "Comment must be at most 500 characters long",
        }),
    });
}
export default CommentValidation;
