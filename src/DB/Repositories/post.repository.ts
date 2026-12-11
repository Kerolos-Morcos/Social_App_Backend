import Post from "../Models/post.model.ts";
import BaseRepository from "./base.repository.ts";
import type { IPost } from "../../Common/Types/interfaces.types.ts";

export default class PostRepository extends BaseRepository<IPost> {
  constructor() {
    super(Post);
  }
}
