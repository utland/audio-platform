import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import fp from "fastify-plugin";
import { readFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { albumResolver } from "../../../presentation/graphql/album/album.resolver.js";
import { artistResolver } from "../../../presentation/graphql/artist/artist.resolver.js";
import { playlistResolver } from "../../../presentation/graphql/playlist/playlist.resolver.js";
import { trackResolver } from "../../../presentation/graphql/track/track.resolver.js";
import { userResolver } from "../../../presentation/graphql/user/user.resolver.js";
import { commonResolver } from "../../../presentation/graphql/common/common.resolver.js";
import { type UserContext } from "../../config/request-context.js";
import { errorHandler } from "../handlers/error.handler.js";
import { mergeTypeDefs } from "@graphql-tools/merge";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { authDirective } from "../../../presentation/graphql/common/directives/auth.directive.js";
import { contextHandler } from "../handlers/context.handler.js";
import path from "node:path";

export interface GraphQLPreExecutionContext {
  fastify: FastifyInstance;
  user?: UserContext;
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
  const graphqlDir = path.resolve(import.meta.dirname, "../../../presentation/graphql");
  const graphqlFiles = await getGraphqlFiles(graphqlDir);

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

  const directives = [authDirective];
  const schemaWithDirectives = directives.reduce(
    (currentSchema, directive) => directive(currentSchema),
    schema
  );

  await fastify.register(mercurius, {
    schema: schemaWithDirectives,
    graphiql: true,
    context: async (request): Promise<GraphQLPreExecutionContext> => {
      return contextHandler(request, fastify);
    },
    errorFormatter: errorHandler
  });
};

export default fp(graphqlPlugin);
