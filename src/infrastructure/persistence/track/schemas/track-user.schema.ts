import { defineEntity, p } from "@mikro-orm/core";
import { BaseLocalEntitySchema } from "../../common/schemas/local-entity.schema";
import { TrackUser } from "@audio-platform/track";

export const TrackUserSchema = defineEntity({
  class: TrackUser,
  name: "TrackUser",
  tableName: "track_user",
  extends: BaseLocalEntitySchema,
  properties: {
    trackId: p.string(),
    userId: p.string()
  }
});
