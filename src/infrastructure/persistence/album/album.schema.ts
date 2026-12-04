import { defineEntity, p } from "@mikro-orm/core";
import { BaseAggregateSchema } from "../common/schemas/aggregate.schema";
import { Album } from "../../../domain/album/album.entity";

export const AlbumSchema = defineEntity({
  class: Album,
  name: "Album",
  tableName: "albums",
  extends: BaseAggregateSchema,
  properties: {
    title: p.string(),
    releaseDate: p.date(),
    imgUrl: p.text().nullable(),
    isClosed: p.boolean().default(true),
    artistId: p.string()
  }
});
