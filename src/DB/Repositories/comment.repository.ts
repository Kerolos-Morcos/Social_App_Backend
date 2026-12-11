import Comment from "../Models/comment.model.ts";
import BaseRepository from "./base.repository.ts";
import type { IComment } from "../../Common/Types/interfaces.types.ts";

export default class CommentRepository extends BaseRepository<IComment> {
  constructor() {
    super(Comment);
  }
}
