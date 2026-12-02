import type { IUser } from "../../Common/Types/interfaces.types.js";
import UserRepository from "../../DB/Repositories/user.repository.js";
import SecurityService from "../../Common/Services/security.service.js";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.js";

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

    if (!updatedUser)
      throw new BadRequestException("User not found");

    return {
      message: "Profile updated successfully",
    };
  };
}

export default new UserService();