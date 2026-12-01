import { ConflictException } from "../../common/domain-errors/conflict.exception";
import { AggregateRoot } from "../../common/domain-objects/aggregate";
import { TrackUser } from "./track-user.entity";

export class Track extends AggregateRoot {
  private likedTracks: TrackUser[];

  constructor(
    public title: string,
    public duration: number,
    public views: number,
    public albumId: string,
    public artistId: string,
    public audioUrl: string
  ) {
    super();

    this.checkDuration();

    this.likedTracks = [];
  }

  public checkDuration(): void {
    if (this.duration <= 0) {
      throw new ConflictException("Duration must be greater than 0");
    }
  }

  public updateViews(): void {
    this.views += 1;
  }

  public isUserLiked(userId: string): boolean {
    return this.likedTracks.some((item) => item.userId === userId);
  }

  public addLike(userId: string): void {
    if (this.isUserLiked(userId)) {
      throw new ConflictException("This track has been liked already");
    }

    const likedTrack = new TrackUser(userId, this);
    this.likedTracks.push(likedTrack);
  }

  public removeLike(userId: string): void {
    if (!this.isUserLiked(userId)) {
      throw new ConflictException("This track has not been liked");
    }

    this.likedTracks.filter((item) => item.userId !== userId);
  }
}
