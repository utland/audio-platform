import { ConflictException } from "../../common/domain-errors/conflict.exception.js";
import { AggregateRoot } from "../../common/domain-objects/aggregate.js";
import { TrackUser } from "./track-user.entity.js";

export class Track extends AggregateRoot {
  public users: TrackUser[];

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

    this.users = [];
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
    return this.users.some((item) => item.userId === userId);
  }

  public addLike(userId: string): void {
    if (this.isUserLiked(userId)) {
      throw new ConflictException("This track has been liked already");
    }

    const likedTrack = new TrackUser(userId, this.id);
    this.users.push(likedTrack);
  }

  public removeLike(userId: string): void {
    if (!this.isUserLiked(userId)) {
      throw new ConflictException("This track has not been liked");
    }

    this.users.filter((item) => item.userId !== userId);
  }
}
