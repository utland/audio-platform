import type { FastifyInstance } from "fastify";
import fs from "fastify-plugin";
import {
  MikroORM,
  PostgreSqlDriver,
  RequestContext,
  type EntityManager
} from "@mikro-orm/postgresql";
import { AlbumSchema } from "../../../infrastructure/persistence/album/album.schema";
import { BaseAggregateSchema } from "../../../infrastructure/persistence/common/schemas/aggregate.schema";
import { BaseLocalEntitySchema } from "../../../infrastructure/persistence/common/schemas/local-entity.schema";
import { ArtistSchema } from "../../../infrastructure/persistence/artist/schemas/artist.schema";
import { SocialLinkSchema } from "../../../infrastructure/persistence/artist/schemas/social-link.schema";
import { PlaylistSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist.schema";
import { PlaylistTrackSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist-track.schema";
import { TrackUserSchema } from "../../../infrastructure/persistence/track/schemas/track-user.schema";
import { UserSchema } from "../../../infrastructure/persistence/user/schemas/user.schema";
import { UserArtistSchema } from "../../../infrastructure/persistence/user/schemas/user-artist.schema";
import { Migrator } from "@mikro-orm/migrations";
import type { BaseSchema } from "../../config/base.schema";
import { TrackSchema } from "../../../infrastructure/persistence/track/schemas/track.shema";

declare module "fastify" {
  interface FastifyInstance {
    orm: MikroORM<EntityManager>;
  }
}

const databasePlugin = async (fastify: FastifyInstance, config: BaseSchema) => {
  const orm = await MikroORM.init({
    driver: PostgreSqlDriver,
    ensureDatabase: false,
    allowGlobalContext: config.NODE_ENV === "test",
    debug: config.NODE_ENV === "production" ? false : ["query", "query-params"],
    colors: false,
    logger(message) {
      fastify.log.debug({ layer: "db" }, message);
    },
    clientUrl: config.POSTGRES_URL,
    entities: [
      BaseAggregateSchema,
      BaseLocalEntitySchema,
      AlbumSchema,
      ArtistSchema,
      SocialLinkSchema,
      TrackSchema,
      TrackUserSchema,
      PlaylistSchema,
      PlaylistTrackSchema,
      UserSchema,
      UserArtistSchema
    ],
    extensions: [Migrator]
  });

  await orm.em.getConnection().execute("SELECT now()");

  await orm.schema.ensureDatabase();
  await orm.schema.update();

  fastify.addHook("onClose", async () => {
    await orm.close();
  });

  fastify.addHook("onRequest", (request, reply, done) => {
    RequestContext.create(orm.em, done);
  });

  fastify.decorate("orm", orm);
};

export default fs(databasePlugin);
