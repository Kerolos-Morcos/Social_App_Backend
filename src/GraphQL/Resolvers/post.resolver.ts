import PostRepository from "../../DB/Repositories/post.repository.ts";

class PostResolver {
  private postRepo: PostRepository = new PostRepository();
  listPosts(
    __: unknown,
    args: { page?: number; limit?: number; populate?: string[] },
  ) {
    return this.postRepo.findAllDocuments({}, null, {
      page: args.page ?? 1,
      limit: args.limit ?? 10,
      populate: args.populate ?? [],
    });
  }
}

export default new PostResolver();
