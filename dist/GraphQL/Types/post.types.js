import { GraphQLID, GraphQLObjectType, GraphQLString } from "graphql";
import { UserType } from "./user.types.js";
export const PostType = new GraphQLObjectType({
    name: "Post",
    description: "This is the post type",
    fields: {
        _id: { type: GraphQLID },
        content: { type: GraphQLString },
        issuer: { type: UserType },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
    },
});
