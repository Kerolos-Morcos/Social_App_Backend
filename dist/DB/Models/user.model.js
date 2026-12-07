import mongoose from "mongoose";
import { genderEnum, providersEnum, roleEnum, } from "../../Common/Types/enum.js";
import SecurityService from "../../Common/Services/security.service.js";
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        minLength: [3, "First name must be at least 3 characters long"],
        maxLength: [30, "First name must be at most 30 characters long"],
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        minLength: [3, "Last name must be at least 3 characters long"],
        maxLength: [30, "Last name must be at most 30 characters long"],
        trim: true,
    },
    email: {
        type: String,
        required: true,
        index: { name: "idx_email", unique: true },
    },
    password: {
        type: String,
        required: function () {
            return this.provider === providersEnum.SYSTEM;
        },
    },
    age: {
        type: Number,
        min: [18, "Age must be at least 18"],
        max: [100, "Age must be at most 100"],
    },
    gender: {
        type: String,
        enum: genderEnum,
        default: genderEnum.OTHER,
    },
    phoneNumber: String,
    role: {
        type: String,
        enum: roleEnum,
        default: roleEnum.USER,
    },
    // Google
    googleSub: {
        type: String,
        index: { name: "idx_googleSub", unique: true, sparse: true },
    },
    // Provider - Method
    provider: {
        type: String,
        enum: providersEnum,
        default: providersEnum.SYSTEM,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    profilePicture: {
        type: String,
        default: null,
    },
    coverPictures: [String],
    isPrivate: {
        type: Boolean,
        default: false,
    },
    isTwoFactorEnabled: {
        type: Boolean,
        default: false,
    },
    fcmToken: {
        type: String,
        default: null,
    },
    // Followers System
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, {
    // options object
    timestamps: true,
});
// Virtuals - Second Method
userSchema.virtual("fullName").get(function () {
    return this.firstName + " " + this.lastName;
});
// Hooks
// Pre-save Hook (Hashing Password and Encrypting Phone Number)
userSchema.pre("save", async function () {
    const isPasswordModified = this.isModified("password");
    const isPhoneNumberModified = this.isModified("phoneNumber");
    if (isPasswordModified && this.password)
        this.password = await SecurityService.hashing(this.password);
    if (isPhoneNumberModified && this.phoneNumber)
        this.phoneNumber = SecurityService.encrypt(this.phoneNumber);
});
// Post-Get Hook (Decrypting Phone Number) - Query Middleware
userSchema.post(["findOne", "find"], async function (result) {
    if (result) {
        if (Array.isArray(result)) {
            result.forEach((user) => {
                if (user.phoneNumber)
                    user.phoneNumber = SecurityService.decrypt(user.phoneNumber);
            });
        }
        else {
            if (result && result.phoneNumber)
                result.phoneNumber = SecurityService.decrypt(result.phoneNumber);
        }
    }
});
// Create a model from the schema
const User = mongoose.model("User", userSchema);
export default User;
