import { loadEnv } from "./core/config/base.schema";
import { configureApp } from "./core/configureApp";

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
