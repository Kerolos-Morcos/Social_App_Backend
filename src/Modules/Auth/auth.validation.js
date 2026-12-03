import { z } from "zod";
class AuthValidation {
    emailSchema = z.strictObject({
        email: z.email({ error: "Invalid Email Format" }),
        lang: z.enum(["en", "ar"]).default("en").optional(), //params
    });
    OTPSchema = z.strictObject({
        otp: z.coerce.string().regex(/^\d{6}$/, {
            error: "OTP must contain exactly 6 digits",
        }),
    });
    loginSchema = this.emailSchema.extend({
        password: z
            .string()
            .regex(/^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/),
    });
    registerSchema = this.loginSchema
        .extend({
        firstName: z.string().regex(/^[\p{L}]{3,30}$/u),
        lastName: z.string().regex(/^[\p{L}]{3,30}$/u),
        age: z.number().min(18).max(100).optional(),
        gender: z.enum(["male", "female", "other"]).default("other"),
        phoneNumber: z.string().regex(/^01[0125][0-9]{8}$/, {
            error: "Please Provide A Valid Egyptian Number",
        }),
        confirmPassword: z.string(),
    })
        .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });
    confirmEmailSchema = this.emailSchema.extend({
        ...this.OTPSchema.shape,
    });
    forgotPasswordSchema = this.emailSchema;
    verifyResetOTPSchema = this.confirmEmailSchema;
    resetPasswordSchema = z
        .strictObject({
        resetToken: z.string().regex(/^[a-f0-9]{64}$/),
        newPassword: this.loginSchema.shape.password,
        confirmPassword: z.string(),
    })
        .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });
    // Google
    googleLoginSchema = z.strictObject({
        idToken: z.string().min(1),
    });
}
export default AuthValidation;
// To Use SuperRefine For Multiple Validation Issues
// .superRefine(
//     (data, ctx) => {
//         if(data.password !== data.confirmPassword){
//             ctx.addIssue({
//                 code: "custom",
//                 message: "Passwords do not match",
//                 path: ['confirmPassword']
//             })
//         }
//     }
// );
