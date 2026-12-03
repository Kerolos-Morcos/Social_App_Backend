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

  // Search User
  searchUsers = async (user: IUser, search: string) => {
    const keyword = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const users = await this.userRepo.findAllDocuments({
      _id: { $ne: user._id },
      $or: [
        { firstName: { $regex: keyword, $options: "i" } },
        { lastName: { $regex: keyword, $options: "i" } },
      ],
    });

    return {
      message: "Users retrieved successfully",
      data: users.map((user) => ({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
      })),
    };
  };
  
}

export default new UserService();
