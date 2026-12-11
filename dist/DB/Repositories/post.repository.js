import Post from "../Models/post.model.js";
import BaseRepository from "./base.repository.js";
export default class PostRepository extends BaseRepository {
    constructor() {
        super(Post);
    }
}
