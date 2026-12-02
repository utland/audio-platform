import { defineEntity, p } from "@mikro-orm/core";
import { UserArtist } from "../../../../domain/user/entities/user-artist.entity";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";
import { UserSchema } from "./user.schema";

export const UserArtistSchema = defineEntity({
  class: UserArtist,
  name: "UserArtist",
  tableName: "user_artist",
  extends: BaseLocalEntitySchema,
  properties: {
    user: () => p.manyToOne(UserSchema),
    artistId: p.string()
  }
});
