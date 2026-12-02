import { defineEntity, p } from "@mikro-orm/core";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";
import { TrackUser } from "../../../../domain/track/entities/track-user.entity";
import { TrackSchema } from "./track.shema";

export const TrackUserSchema = defineEntity({
  class: TrackUser,
  name: "TrackUser",
  tableName: "track_user",
  extends: BaseLocalEntitySchema,
  properties: {
    track: () => p.manyToOne(TrackSchema),
    userId: p.string()
  }
});
