import type { IUser } from "../../Common/Types/interfaces.types.ts";
import UserRepository from "../../DB/Repositories/user.repository.ts";
import SecurityService from "../../Common/Services/security.service.ts";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.ts";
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

  //   Suggestions
  suggestUsers = async (user: IUser) => {
    const users = await this.userRepo.findAllDocuments({
      _id: { $nin: [user._id, ...user.following] },
    });

    return {
      message: "Suggested users retrieved successfully",
      data: users.slice(0, 10).map((user) => ({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        profilePicture: user.profilePicture,
      })),
    };
  };

  // Privacy
  updatePrivacy = async (user: IUser, isPrivate: boolean) => {
    await this.userRepo.findAndUpdateDocument({ _id: user._id }, { isPrivate });

    return {
      message: "Privacy settings updated successfully",
    };
  };

  // Getting User Profile
  getUserProfile = async (user: IUser, userId: string) => {
    const targetUser = await this.userRepo.findDocumentById({
      _id: new Types.ObjectId(userId),
    });

    if (!targetUser) throw new BadRequestException("User not found");
    if (targetUser.isPrivate)
      throw new BadRequestException("This account is private");

    const isFollower = targetUser.followers.some(
      (id) => String(id) === String(user._id),
    );

    const isOwner = String(targetUser._id) === String(user._id);

    if (targetUser.isPrivate && !isFollower && !isOwner)
      throw new BadRequestException("This account is private");

    return {
      message: "Profile retrieved successfully",
      data: {
        _id: targetUser._id,
        firstName: targetUser.firstName,
        lastName: targetUser.lastName,
        profilePicture: targetUser.profilePicture,
        coverPictures: targetUser.coverPictures,
        followers: targetUser.followers,
        following: targetUser.following,
        isPrivate: targetUser.isPrivate,
      },
    };
  };
}

export default new UserService();
