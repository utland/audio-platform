import { PostgreSqlDriver, type Options } from "@mikro-orm/postgresql";
import { Migrator } from "@mikro-orm/migrations";
import { BaseAggregateSchema } from "../../../infrastructure/persistence/common/schemas/aggregate.schema";
import { BaseLocalEntitySchema } from "../../../infrastructure/persistence/common/schemas/local-entity.schema";
import { AlbumSchema } from "../../../infrastructure/persistence/album/album.schema";
import { ArtistSchema } from "../../../infrastructure/persistence/artist/schemas/artist.schema";
import { SocialLinkSchema } from "../../../infrastructure/persistence/artist/schemas/social-link.schema";
import { TrackSchema } from "../../../infrastructure/persistence/track/schemas/track.shema";
import { TrackUserSchema } from "../../../infrastructure/persistence/track/schemas/track-user.schema";
import { PlaylistSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist.schema";
import { PlaylistTrackSchema } from "../../../infrastructure/persistence/playlist/schemas/playlist-track.schema";
import { UserSchema } from "../../../infrastructure/persistence/user/schemas/user.schema";
import { UserArtistSchema } from "../../../infrastructure/persistence/user/schemas/user-artist.schema";

export const createOrmOptions = (postgresUrl: string): Options => ({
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
    path: "src/core/common/db/migrations",
    tableName: "mikro_orm_migrations",
    transactional: true,
    allOrNothing: true,
    emit: "ts",
    snapshot: true
  }
});
