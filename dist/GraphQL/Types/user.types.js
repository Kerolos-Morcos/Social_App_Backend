import { GraphQLID, GraphQLObjectType, GraphQLString } from "graphql";
export const UserType = new GraphQLObjectType({
    name: "User",
    description: "This is the user type",
    fields: {
        _id: { type: GraphQLID },
        firstName: { type: GraphQLString },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
        lastName: { type: GraphQLString },
        email: { type: GraphQLString },
        age: { type: GraphQLString },
        gender: { type: GraphQLString },
        phoneNumber: { type: GraphQLString },
        role: { type: GraphQLString },
        provider: { type: GraphQLString },
        isEmailVerified: { type: GraphQLString },
        profilePicture: { type: GraphQLString },
        coverPictures: { type: GraphQLString },
        isPrivate: { type: GraphQLString },
        isTwoFactorEnabled: { type: GraphQLString },
    },
});
