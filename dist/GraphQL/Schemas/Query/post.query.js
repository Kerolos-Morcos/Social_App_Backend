import { GraphQLList, GraphQLString } from "graphql";
import postResolver from "../../Resolvers/post.resolver.js";
import { PostType } from "../../Types/post.types.js";
import { ListPostsArgs } from "../../Args/post.args.js";
class PostQuery {
    queryRegister() {
        return {
            listPosts: {
                type: new GraphQLList(PostType),
                args: ListPostsArgs,
                resolve: postResolver.listPosts.bind(postResolver), //bind to make sure the context is passed to the resolver
            },
        };
    }
}
export default new PostQuery();
