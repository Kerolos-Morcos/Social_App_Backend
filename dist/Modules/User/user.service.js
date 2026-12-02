import UserRepository from "../../DB/Repositories/user.repository.js";
import SecurityService from "../../Common/Services/security.service.js";
import { BadRequestException } from "../../Common/Utils/Errors/exception.error.js";
class UserService {
    userRepo = new UserRepository();
    // Get Profile
    getProfile = (user) => {
        return user;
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
}
export default new UserService();
