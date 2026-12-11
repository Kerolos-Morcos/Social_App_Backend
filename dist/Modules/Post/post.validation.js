import { z } from "zod";
class PostValidation {
    createPostSchema = z.strictObject({
        content: z
            .string()
            .trim()
            .min(1, { message: "Content must be at least 1 character long" })
            .max(500, { message: "Content must be at most 500 characters long" }),
    });
    postIdSchema = z.strictObject({
        postId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid post ID",
        }),
    });
    updatePostSchema = z.strictObject({
        postId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid post ID",
        }),
        content: z
            .string()
            .trim()
            .min(1, {
            message: "Content must be at least 1 character long",
        })
            .max(500, {
            message: "Content must be at most 500 characters long",
        }),
    });
}
export default PostValidation;
