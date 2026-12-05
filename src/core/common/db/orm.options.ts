import { PostgreSqlDriver, type Options } from "@mikro-orm/postgresql";
import { Migrator } from "@mikro-orm/migrations";
import { AlbumSchema } from "../../../infrastructure/persistence/album/album.schema.js";
import { BaseAggregateSchema } from "../../../infrastructure/persistence/common/schemas/aggregate.schema.js";
import { BaseLocalEntitySchema } from "../../../infrastructure/persistence/common/schemas/local-entity.schema.js";
import { ArtistSchema } from "../../../infrastructure/persistence/artist/schemas/artist.schema.js";
import { SocialLinkSchema } from "../../../infrastructure/persistence/artist/schemas/social-link.schema.js";
import { PlaylistSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist.schema.js";
import { PlaylistTrackSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist-track.schema.js";
import { TrackUserSchema } from "../../../infrastructure/persistence/track/schemas/track-user.schema.js";
import { UserSchema } from "../../../infrastructure/persistence/user/schemas/user.schema.js";
import { UserArtistSchema } from "../../../infrastructure/persistence/user/schemas/user-artist.schema.js";
import { TrackSchema } from "../../../infrastructure/persistence/track/schemas/track.shema.js";
import { DataIndexGenerator, SchemaOnlyGenerator } from "./migration.generator.js";

export type MigrationMode = "schema" | "data";

export const createOrmOptions = (postgresUrl: string, mode: MigrationMode = "schema"): Options => {
  const isData = mode === "data";

  return {
    driver: PostgreSqlDriver,
    clientUrl: postgresUrl,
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
    extensions: [Migrator],
    migrations: {
      path: isData ? "dist/core/common/db/migrations-data" : "dist/core/common/db/migrations",
      pathTs: isData ? "src/core/common/db/migrations-data" : "src/core/common/db/migrations",
      tableName: isData ? "mikro_orm_data_migrations" : "mikro_orm_migrations",
      transactional: !isData,
      allOrNothing: !isData,
      snapshot: false,
      emit: "ts",
      generator: isData ? DataIndexGenerator : SchemaOnlyGenerator
    }
  };
};
