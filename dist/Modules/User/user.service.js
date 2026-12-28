import UserRepository from "../../DB/Repositories/user.repository.js";
import SecurityService from "../../Common/Services/security.service.js";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.js";
import { Types } from "mongoose";
import FileService from "../../Common/Services/file.service.js";
import NotificationService from "../../Common/Services/notification.service.js";
import ConversationRepository from "../../DB/Repositories/conversation.repository.js";
import { conversationEnum } from "../../Common/Types/enum.js";
class UserService {
    userRepo = new UserRepository();
    fileService = new FileService();
    notificationService = new NotificationService();
    conversationRepo = new ConversationRepository();
    // Get Profile
    getProfile = (user) => {
        return user;
    };
    // Get All Users
    getAllUsers = async () => {
        const users = await this.userRepo.findAllDocuments({});
        return users;
    };
    // Update Profile
    updateProfile = async (user, body) => {
        if (body.phoneNumber)
            body.phoneNumber = SecurityService.encrypt(body.phoneNumber);
        const updatedUser = await this.userRepo.findAndUpdateDocument({ _id: user._id }, body);
        if (!updatedUser)
            throw new BadRequestException("User not found");
        return {
            message: "Profile updated successfully",
        };
    };
    // Follow User
    followUser = async (user, userId) => {
        if (String(user._id) === userId)
            throw new BadRequestException("You cannot follow yourself");
        const targetUser = await this.userRepo.findDocumentById({
            _id: new Types.ObjectId(userId),
        });
        if (!targetUser)
            throw new BadRequestException("User not found");
        if (targetUser.isPrivate)
            throw new BadRequestException("This account is private");
        const isAlreadyFollowing = targetUser.followers.some((id) => String(id) === String(user._id));
        if (isAlreadyFollowing)
            throw new BadRequestException("You are already following this user");
        await this.userRepo.findAndUpdateDocument({ _id: user._id }, { $addToSet: { following: targetUser._id } });
        await this.userRepo.findAndUpdateDocument({ _id: targetUser._id }, { $addToSet: { followers: user._id } });
        // Send Notification to the followed user
        if (targetUser.fcmToken) {
            try {
                await this.sendNotification(targetUser.fcmToken, "New Follower", `${user.firstName} ${user.lastName} has followed you.`);
            }
            catch (error) {
                throw new BadRequestException("Failed to send notification to the followed user");
            }
        }
        return { message: "User followed successfully" };
    };
    // Unfollow User
    unfollowUser = async (user, userId) => {
        const targetUser = await this.userRepo.findDocumentById({
            _id: new Types.ObjectId(userId),
        });
        if (!targetUser)
            throw new BadRequestException("User not found");
        await this.userRepo.findAndUpdateDocument({ _id: user._id }, { $pull: { following: targetUser._id } });
        await this.userRepo.findAndUpdateDocument({ _id: targetUser._id }, { $pull: { followers: user._id } });
        return { message: "User unfollowed successfully" };
    };
    // Search User
    searchUsers = async (user, search) => {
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
    suggestUsers = async (user) => {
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
    updatePrivacy = async (user, isPrivate) => {
        await this.userRepo.findAndUpdateDocument({ _id: user._id }, { isPrivate });
        return {
            message: "Privacy settings updated successfully",
        };
    };
    // Getting User Profile
    getUserProfile = async (user, userId) => {
        const targetUser = await this.userRepo.findDocumentById({
            _id: new Types.ObjectId(userId),
        });
        if (!targetUser)
            throw new BadRequestException("User not found");
        if (targetUser.isPrivate)
            throw new BadRequestException("This account is private");
        const isFollower = targetUser.followers.some((id) => String(id) === String(user._id));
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
    // Upload File to S3 Bucket
    uploadFileService = async (file) => {
        if (!file)
            throw new BadRequestException("No file provided");
        return this.fileService.uploadFile(file, "Profiles");
    };
    // Delete File from S3 Bucket
    deleteFileService = async (key) => {
        if (!key)
            throw new BadRequestException("No key provided");
        return this.fileService.deleteFile(key);
    };
    // Delete Many Files from S3 Bucket
    deleteManyFilesService = async (keys) => {
        if (!keys || keys.length === 0)
            throw new BadRequestException("No keys provided");
        return this.fileService.deleteManyFiles(keys);
    };
    // Upload Profile Picture
    async uploadProfilePictureService(user, file) {
        if (!file)
            throw new BadRequestException("No file provided");
        const { url, key } = await this.fileService.uploadFile(file, `Profiles/${user._id}`);
        await this.userRepo.findByIdAndUpdateDocument(user._id, { profilePicture: key }, { returnDocument: "after" });
        return { url, key };
    }
    // Save FCM Token
    async saveFcmToken(fcmToken, _id) {
        if (!fcmToken)
            throw new BadRequestException("No token provided");
        const user = await this.userRepo.findByIdAndUpdateDocument(_id, { fcmToken }, { new: true });
        if (!user)
            throw new BadRequestException("User not found");
        return { message: "FCM token saved successfully" };
    }
    // Send Notification
    async sendNotification(fcmToken, title, body) {
        return this.notificationService.sendToDevice({
            token: fcmToken,
            data: { title, body },
        });
    }
    // Get Chat Friends
    getChatFriends = async (user) => {
        const users = await this.userRepo.findAllDocuments({
            _id: {
                $in: user.following,
                $ne: user._id,
            },
            followers: user._id,
        });
        const requests = users.map((friend) => ({
            _id: friend._id.toString(),
            requestFromId: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
            },
            requestToId: {
                _id: friend._id,
                firstName: friend.firstName,
                lastName: friend.lastName,
            },
        }));
        const groups = await this.conversationRepo.findAllDocuments({
            type: conversationEnum.GROUP,
            members: user._id,
        });
        return {
            requests,
            groups,
        };
    };
    // Create Chat Group
    createChatGroup = async (user, body) => {
        const { name, memberIds } = body;
        const allIds = [String(user._id), ...memberIds];
        if (!name || memberIds.length < 1) {
            throw new BadRequestException("Invalid group data");
        }
        const members = await this.userRepo.findAllDocuments({
            _id: { $in: allIds },
        });
        if (members.length !== allIds.length) {
            throw new BadRequestException("Members not found");
        }
        for (const member of members) {
            for (const id of allIds) {
                if (String(member._id) === id)
                    continue;
                const isFriend = member.following.some((followId) => String(followId) === id);
                if (!isFriend) {
                    throw new BadRequestException("All members must be friends");
                }
            }
        }
        const group = await this.conversationRepo.createDocument({
            type: conversationEnum.GROUP,
            name,
            members: allIds.map((id) => new Types.ObjectId(id)),
        });
        return {
            message: "Group created successfully",
            data: group,
        };
    };
}
export default new UserService();
