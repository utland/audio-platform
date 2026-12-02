import "dotenv/config";
import Fastify from "fastify";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import albumModulePlugin from "./core/modules/album-module.plugin.js";
import artistModulePlugin from "./core/modules/artist-module.plugin.js";
import playlistModulePlugin from "./core/modules/playlist-module.plugin.js";
import trackModulePlugin from "./core/modules/track-module.plugin.js";
import userModulePlugin from "./core/modules/user-module.plugin.js";
import { loadEnv, type BaseSchema } from "./core/config/base.schema.js";
import { requestContextStorage } from "./core/common/request-context.js";
import { randomUUID } from "crypto";
import instancesInitPlugin from "./core/common/plugins/instances-init.plugin.js";
import graphqlPlugin from "./core/common/plugins/graphql.plugin.js";
import databasePlugin from "./core/common/plugins/database.plugin.js";

export const configureApp = (enableLogger = false, config: BaseSchema) => {
  const fastify = Fastify({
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
    const businessProcessId = (request.headers["x-request-id"] as string) || randomUUID();

    reply.header("x-request-id", businessProcessId);
    requestContextStorage.run({ businessProcessId }, done);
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

const bootstrap = () => {
  const config = loadEnv();
  const fastify = configureApp(true, config);

  fastify.listen({ port: config.PORT, host: config.HOST }, (err, address) => {
    if (err) {
      fastify.log.error(err);
      process.exit(1);
    }

    fastify.log.info(`Server listening at ${address}`);
  });
};

bootstrap();
