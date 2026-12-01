import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import fp from "fastify-plugin";
import { readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { albumResolver } from "../../presentation/graphql/album/album.resolver.js";
import { artistResolver } from "../../presentation/graphql/artist/artist.resolver.js";
import { playlistResolver } from "../../presentation/graphql/playlist/playlist.resolver.js";
import { trackResolver } from "../../presentation/graphql/track/track.resolver.js";
import { userResolver } from "../../presentation/graphql/user/user.resolver.js";
import { commonResolver } from "../../presentation/graphql/common/common.resolver.js";
import { UnauthorizedException } from "../../domain/common/domain-errors/unauthorized.exception.js";
import { getRequestContext, requestContextStorage, type UserContext } from "./request-context.js";
import { get } from "node:http";

const require = createRequire(import.meta.url);
const { mergeTypeDefs } = require("@graphql-tools/merge") as typeof import("@graphql-tools/merge");
const { makeExecutableSchema } =
  require("@graphql-tools/schema") as typeof import("@graphql-tools/schema");

interface GraphQLPreExecutionContext {
  fastify: FastifyInstance;
}

const getGraphqlFiles = async (path: string): Promise<string[]> => {
  const files: string[] = [];

  const dir = await readdir(path, { withFileTypes: true });
  for (let entry of dir) {
    if (entry.isDirectory()) {
      const foundFiles = await getGraphqlFiles(`${path}/${entry.name}`);
      files.push(...foundFiles);
    }

    const isGraphql = entry.name.endsWith(".graphql");
    if (isGraphql) {
      const file = readFileSync(`${path}/${entry.name}`, "utf-8");
      files.push(file);
    }
  }

  return files;
};

const graphqlPlugin = async (fastify: FastifyInstance) => {
  const graphqlFiles = await getGraphqlFiles("src/presentation/graphql");
  const mergedTypeDefs = mergeTypeDefs(graphqlFiles);
  const schema = makeExecutableSchema({
    typeDefs: mergedTypeDefs,
    resolvers: [
      albumResolver,
      artistResolver,
      playlistResolver,
      trackResolver,
      userResolver,
      commonResolver
    ]
  });

  await fastify.register(mercurius, {
    schema,
    graphiql: true,
    context: async (request): Promise<GraphQLPreExecutionContext> => {
      let user: UserContext | null = null;
      let authError: UnauthorizedException | null = null;
      if (request.headers.authorization) {
        const [type, token] = request.headers.authorization.split(" ");
        if (token && type === "Bearer") {
          try {
            user = (await fastify.jwtService.decrypt(token)) as UserContext;

            const store = getRequestContext();
            store.user = user;
          } catch (error) {
            authError = new UnauthorizedException("Token is invalid");
          }
        } else {
          authError = new UnauthorizedException("Token is absent");
        }
      } else {
        authError = new UnauthorizedException("Authorization Header is empty");
      }
      return { fastify: request.server };
    }
  });
};

export default fp(graphqlPlugin);
