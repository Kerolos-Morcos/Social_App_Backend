import type { IUser } from "../../Common/Types/interfaces.types.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import SecurityService from "../../Common/Services/security.service.js";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.js";
import { Types } from "mongoose";

class UserService {
  private userRepo = new UserRepository();

  // Get Profile
  getProfile = (user: IUser) => {
    return user;
  };

  // Update Profile
  updateProfile = async (user: IUser, body: Partial<IUser>) => {
    if (body.phoneNumber)
      body.phoneNumber = SecurityService.encrypt(body.phoneNumber);

    const updatedUser = await this.userRepo.findAndUpdateDocument(
      { _id: user._id },
      body,
    );

    if (!updatedUser) throw new BadRequestException("User not found");

    return {
      message: "Profile updated successfully",
    };
  };

  // Follow User
  followUser = async (user: IUser, userId: string) => {
    if (String(user._id) === userId)
      throw new BadRequestException("You cannot follow yourself");

    const targetUser = await this.userRepo.findDocumentById({
      _id: new Types.ObjectId(userId),
    });

    if (!targetUser) throw new BadRequestException("User not found");

    await this.userRepo.findAndUpdateDocument(
      { _id: user._id },
      { $addToSet: { following: targetUser._id } },
    );

    await this.userRepo.findAndUpdateDocument(
      { _id: targetUser._id },
      { $addToSet: { followers: user._id } },
    );

    return { message: "User followed successfully" };
  };

  // Unfollow User
  unfollowUser = async (user: IUser, userId: string) => {
    const targetUser = await this.userRepo.findDocumentById({
      _id: new Types.ObjectId(userId),
    });

    if (!targetUser) throw new BadRequestException("User not found");

    await this.userRepo.findAndUpdateDocument(
      { _id: user._id },
      { $pull: { following: targetUser._id } },
    );

    await this.userRepo.findAndUpdateDocument(
      { _id: targetUser._id },
      { $pull: { followers: user._id } },
    );

    return { message: "User unfollowed successfully" };
  };
}

export default new UserService();
