import Fastify from "fastify";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import albumModulePlugin from "./modules/album-module.plugin.js";
import artistModulePlugin from "./modules/artist-module.plugin.js";
import playlistModulePlugin from "./modules/playlist-module.plugin.js";
import trackModulePlugin from "./modules/track-module.plugin.js";
import userModulePlugin from "./modules/user-module.plugin.js";
import { type BaseSchema } from "./config/base.schema.js";
import { requestContextStorage } from "./config/request-context.js";
import { randomUUID } from "crypto";
import instancesInitPlugin from "./common/plugins/instances-init.plugin.js";
import graphqlPlugin from "./common/plugins/graphql.plugin.js";
import databasePlugin from "./common/plugins/database.plugin.js";
import { createServer } from "http";

export const configureApp = (enableLogger = false, config: BaseSchema) => {
  const fastify = Fastify({
    serverFactory: (handler) =>
      createServer((req, res) => {
        const businessProcessId = (req.headers["x-request-id"] as string) || randomUUID();
        res.setHeader("x-request-id", businessProcessId);
        requestContextStorage.run({ businessProcessId, config }, () => handler(req, res));
      }),
    logger: enableLogger
      ? {
          level: config.NODE_ENV === "production" ? "info" : "debug",
          mixin() {
            const store = requestContextStorage.getStore();
            if (!store) return {};
            return {
              businessProcessId: store.businessProcessId,
              ...(store.user ? { userId: store.user.id } : {})
            };
          }
        }
      : false
  }).withTypeProvider<TypeBoxTypeProvider>();

  fastify.addHook("onRequest", (request, reply, done) => {
    if (requestContextStorage.getStore()) return done();

    const businessProcessId = (request.headers["x-request-id"] as string) || randomUUID();
    reply.header("x-request-id", businessProcessId);
    requestContextStorage.run({ businessProcessId, config }, done);
  });

  fastify.register(databasePlugin, config);
  fastify.register(instancesInitPlugin);
  fastify.register(graphqlPlugin);

  fastify.register(albumModulePlugin);
  fastify.register(artistModulePlugin);
  fastify.register(playlistModulePlugin);
  fastify.register(trackModulePlugin);
  fastify.register(userModulePlugin);

  return fastify;
};
