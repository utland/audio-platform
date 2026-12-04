import { defineEntity, p } from "@mikro-orm/core";
import { SocialLink } from "../../../../domain/artist/entities/social-link.entity";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";

export const SocialLinkSchema = defineEntity({
  class: SocialLink,
  extends: BaseLocalEntitySchema,
  properties: {
    platform: p.string(),
    url: p.string(),
    artistId: p.string()
  }
});
