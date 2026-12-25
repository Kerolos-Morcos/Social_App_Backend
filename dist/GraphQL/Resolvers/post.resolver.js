import PostRepository from "../../DB/Repositories/post.repository.js";
class PostResolver {
    postRepo = new PostRepository();
    listPosts(__, args) {
        return this.postRepo.findAllDocuments({}, null, {
            page: args.page ?? 1,
            limit: args.limit ?? 10,
            populate: args.populate ?? [],
        });
    }
}
export default new PostResolver();
