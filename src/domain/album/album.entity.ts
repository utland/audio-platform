import type { Track } from "@audio-platform/track";
import { AggregateRoot } from "../common/domain-objects/aggregate";

export class Album extends AggregateRoot {
  tracks: Track[];

  constructor(
    public title: string,
    public releaseDate: Date,
    public artistId: string,
    public imgUrl: string,
    public isClosed: boolean = true
  ) {
    super();
    this.tracks = [];
  }

  public closeAlbum(): void {
    this.isClosed = true;
  }

  public openAlbum(): void {
    this.isClosed = false;
  }
}
