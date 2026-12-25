import { GraphQLObjectType, GraphQLSchema } from "graphql";
import postQuery from "./Schemas/Query/post.query.js";
export const mainSchema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: "QuerySchema",
        description: "Main Query Schema",
        fields: {
            ...postQuery.queryRegister(),
        },
    }),
});
