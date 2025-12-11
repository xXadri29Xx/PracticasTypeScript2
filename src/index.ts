import { ApolloServer } from "apollo-server";
import { typeDefs } from "./graphql/schema";
import { resolvers } from "./graphql/resolvers";
import { connectToMongoDB } from "./db/mongo";
import { getUserFromToken } from "./auth";

const start = async () =>{
    await connectToMongoDB();
    
    const server = new ApolloServer({
        typeDefs,
        resolvers,
        context: async ({ req }) =>{
            const authHeader = req.headers.authorization;
            const user = authHeader ? await getUserFromToken(authHeader!) : null;
            return { user };
        }
    });

    await server.listen({port:4000});
    console.log("Graphql funcionando")
};

start().catch((err) =>{
    console.error("Apollo server error: ", err)
})