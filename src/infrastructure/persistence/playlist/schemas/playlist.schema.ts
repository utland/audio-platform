import { Collection, defineEntity, p } from "@mikro-orm/core";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { Playlist } from "../../../../domain/playlist/entity/playlist.entity";
import { PlaylistTrackSchema } from "./playlist-track.schema";

export const PlaylistSchema = defineEntity({
  class: Playlist,
  name: "Playlist",
  tableName: "playlists",
  extends: BaseAggregateSchema,
  properties: {
    name: p.string(),
    isPublic: p.boolean(),
    imgUrl: p.text(),
    ownerId: p.string(),
    tracks: () => p.oneToMany(PlaylistTrackSchema).mappedBy("playlist")
  },
  hooks: {
    onLoad: [
      ({ entity }) => {
        if (entity.tracks instanceof Collection) {
          entity.tracks = entity.tracks.getItems();
        }
      }
    ]
  }
});
