import { defineEntity, p } from "@mikro-orm/core";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { Track } from "@audio-platform/track";

export const TrackSchema = defineEntity({
  class: Track,
  name: "Track",
  tableName: "tracks",
  extends: BaseAggregateSchema,
  properties: {
    title: p.string().index("idx_tracks_title"),
    duration: p.float(),
    views: p.float().default(0),
    audioUrl: p.text(),
    albumId: p.string(),
    artistId: p.string()
  }
});
