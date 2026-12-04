import { BadRequestException } from "../../common/domain-errors/bad-request.exception";
import { AggregateRoot } from "../../common/domain-objects/aggregate";
import { PlaylistTrack } from "./playlist-track.entity";

export class Playlist extends AggregateRoot {
  public tracks: PlaylistTrack[];

  constructor(
    public name: string,
    public ownerId: string,
    public isPublic: boolean = false,
    public imgUrl?: string
  ) {
    super();
    this.tracks = [];
  }

  public addTrack(trackId: string): void {
    const isAdded = this.tracks.some((item) => trackId === item.trackId);
    if (isAdded) throw new BadRequestException("Track already exists in this playlist");

    const playlistTrack = new PlaylistTrack(trackId, this);
    this.tracks.push(playlistTrack);
  }

  public removeTrack(trackId: string): void {
    const isAdded = this.tracks.some((item) => trackId === item.trackId);
    if (!isAdded) throw new BadRequestException("Track not found in this playlist");

    this.tracks = this.tracks.filter((item) => item.trackId !== trackId);
  }

  public toggleVisibility(): void {
    this.isPublic = !this.isPublic;
  }
}
