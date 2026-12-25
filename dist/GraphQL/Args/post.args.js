import { GraphQLInt, GraphQLList, GraphQLString } from "graphql";
export const ListPostsArgs = {
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    populate: { type: new GraphQLList(GraphQLString) },
};
