import Comment from "../Models/comment.model.js";
import BaseRepository from "./base.repository.js";
export default class CommentRepository extends BaseRepository {
    constructor() {
        super(Comment);
    }
}
