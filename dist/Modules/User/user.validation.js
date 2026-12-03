import { z } from "zod";
class UserValidation {
    updateProfileSchema = z
        .strictObject({
        firstName: z
            .string()
            .regex(/^[\p{L}]{3,30}$/u)
            .optional(),
        lastName: z
            .string()
            .regex(/^[\p{L}]{3,30}$/u)
            .optional(),
        age: z.number().min(18).max(100).optional(),
        gender: z.enum(["male", "female", "other"]).optional(),
        phoneNumber: z
            .string()
            .regex(/^01[0125][0-9]{8}$/)
            .optional(),
    })
        .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update",
    });
    userIdSchema = z.strictObject({
        userId: z.string().regex(/^[a-fA-F0-9]{24}$/, {
            message: "Invalid user ID",
        }),
    });
    searchUsersSchema = z.strictObject({
        search: z.string().trim().min(1).max(100),
    });
    privacySchema = z.strictObject({
        isPrivate: z.boolean(),
    });
}
export default UserValidation;
