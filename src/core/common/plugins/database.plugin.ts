import type { FastifyInstance } from "fastify";
import fs from "fastify-plugin";
import { MikroORM, RequestContext, type EntityManager } from "@mikro-orm/postgresql";
import type { BaseSchema } from "../../config/base.schema";
import { createOrmOptions } from "../db/orm.options";

declare module "fastify" {
  interface FastifyInstance {
    orm: MikroORM<EntityManager>;
  }
}

const databasePlugin = async (fastify: FastifyInstance, config: BaseSchema) => {
  const orm = await MikroORM.init({
    ...createOrmOptions(config.POSTGRES_URL),
    ensureDatabase: false,
    allowGlobalContext: config.NODE_ENV === "test",
    debug: config.NODE_ENV === "production" ? false : ["query", "query-params"],
    colors: false,
    logger(message) {
      fastify.log.debug({ layer: "db" }, message);
    }
  });

  await orm.em.getConnection().execute("SELECT now()");

  await orm.schema.ensureDatabase();

  if (config.NODE_ENV === "test") {
    await orm.schema.update();
  }

  fastify.addHook("onClose", async () => {
    await orm.close();
  });

  fastify.addHook("onRequest", (request, reply, done) => {
    RequestContext.create(orm.em, done);
  });

  fastify.decorate("orm", orm);
};

export default fs(databasePlugin);
