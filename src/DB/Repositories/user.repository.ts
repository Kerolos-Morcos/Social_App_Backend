import type { IUser } from "../../Common/Types/interfaces.types.js";
import User from "../Models/user.model.js";
import BaseRepository from "./base.repository.js";

export default class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(User);
  }

  // Functions
  findUserByEmail(email: string) {
    return this.findOneDocument({ email: { $regex: email, $options: "i" } });
  }

  findAllUserDocuments(filters = {}) {
    // return this.findAllDocuments(filters);
    // return this.findAllDocuments(filters).select('firstName lastName').sort({ firstName: -1 }).limit(2).skip(1);
    return this.findAllDocuments(filters)
      .select("firstName lastName email role age")
      .sort({ firstName: -1 });
  }
}
