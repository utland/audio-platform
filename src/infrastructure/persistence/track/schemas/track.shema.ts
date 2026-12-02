import { Cascade, defineEntity, p } from "@mikro-orm/core";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { Track } from "../../../../domain/track/entities/track.entity";
import { TrackUserSchema } from "./track-user.schema";

export const TrackSchema = defineEntity({
  class: Track,
  name: "Track",
  tableName: "tracks",
  extends: BaseAggregateSchema,
  properties: {
    title: p.string(),
    duration: p.float(),
    views: p.float().default(0),
    audioUrl: p.text(),
    albumId: p.string(),
    artistId: p.string(),
    likedTracks: () => p.oneToMany(TrackUserSchema).mappedBy("track").cascade(Cascade.REMOVE)
  }
});
