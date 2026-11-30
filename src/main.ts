import "dotenv/config";
import Fastify from "fastify";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import instancesInitPlugin from "./core/common/instances-init.plugin.js";
import graphqlPlugin from "./core/common/graphql.plugin.js";
import albumModulePlugin from "./core/modules/album-module.plugin.js";
import artistModulePlugin from "./core/modules/artist-module.plugin.js";
import playlistModulePlugin from "./core/modules/playlist-module.plugin.js";
import trackModulePlugin from "./core/modules/track-module.plugin.js";
import userModulePlugin from "./core/modules/user-module.plugin.js";
import { loadEnv, type BaseSchema } from "./core/config/base.schema.js";

export const configureApp = (logger = false, config: BaseSchema) => {
  const fastify = Fastify({
    logger
  }).withTypeProvider<TypeBoxTypeProvider>();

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
