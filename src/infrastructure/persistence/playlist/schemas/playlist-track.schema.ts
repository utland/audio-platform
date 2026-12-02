import { defineEntity, p } from "@mikro-orm/core";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";
import { PlaylistTrack } from "../../../../domain/playlist/entity/playlist-track.entity";
import { PlaylistSchema } from "./playlist.schema";

export const PlaylistTrackSchema = defineEntity({
  class: PlaylistTrack,
  name: "PlaylistTrack",
  tableName: "playlist_track",
  extends: BaseLocalEntitySchema,
  properties: {
    trackId: p.string(),
    playlist: () => p.manyToOne(PlaylistSchema),
    dateAdded: p.date()
  }
});
