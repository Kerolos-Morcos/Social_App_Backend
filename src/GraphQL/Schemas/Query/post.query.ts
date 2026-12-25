import { GraphQLList, GraphQLString } from "graphql";
import postResolver from "../../Resolvers/post.resolver.ts";
import { PostType } from "../../Types/post.types.ts";
import { ListPostsArgs } from "../../Args/post.args.ts";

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
