import { defineEntity, p } from "@mikro-orm/core";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";
import { PlaylistTrack } from "../../../../domain/playlist/entity/playlist-track.entity";

export const PlaylistTrackSchema = defineEntity({
  class: PlaylistTrack,
  name: "PlaylistTrack",
  tableName: "playlist_tracks",
  extends: BaseLocalEntitySchema,
  properties: {
    trackId: p.string(),
    playlistId: p.string(),
    dateAdded: p.date()
  }
});
