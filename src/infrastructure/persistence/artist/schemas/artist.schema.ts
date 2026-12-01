import { Cascade, defineEntity, p } from "@mikro-orm/core";
import { Artist } from "../../../../domain/artist/entities/artist.entity";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { SocialLinkSchema } from "./social-link.schema";

export const ArtistSchema = defineEntity({
  class: Artist,
  name: "Artist",
  tableName: "artists",
  extends: BaseAggregateSchema,
  properties: {
    name: p.string(),
    bio: p.string(),
    photoUrl: p.text(),
    verified: p.boolean().default(false),
    socialLinks: () => p.oneToMany(SocialLinkSchema).mappedBy("artist").cascade(Cascade.REMOVE)
  }
});
