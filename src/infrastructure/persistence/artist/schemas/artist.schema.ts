import { Cascade, Collection, defineEntity, p } from "@mikro-orm/core";
import { Artist } from "../../../../domain/artist/entities/artist.entity";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";

export const ArtistSchema = defineEntity({
  class: Artist,
  name: "Artist",
  tableName: "artists",
  extends: BaseAggregateSchema,
  properties: {
    userId: p.string().index("idx_artists_user_id"),
    name: p.string().index("idx_artists_name"),
    bio: p.string(),
    photoUrl: p.text(),
    verified: p.boolean().default(false)
  }
});
