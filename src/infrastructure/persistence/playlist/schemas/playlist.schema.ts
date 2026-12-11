import { defineEntity, p } from "@mikro-orm/core";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { Playlist } from "../../../../domain/playlist/entity/playlist.entity";

export const PlaylistSchema = defineEntity({
  class: Playlist,
  name: "Playlist",
  tableName: "playlists",
  extends: BaseAggregateSchema,
  properties: {
    name: p.string(),
    isPublic: p.boolean(),
    imgUrl: p.text().nullable(),
    ownerId: p.string()
  }
});
