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
}
export default UserValidation;
