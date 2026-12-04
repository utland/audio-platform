import { BadRequestException } from "../../common/domain-errors/bad-request.exception";
import { AggregateRoot } from "../../common/domain-objects/aggregate";
import { UserArtist } from "./user-artist.entity";

export enum UserRole {
  LISTENER = "LISTENER",
  ADMIN = "ADMIN",
  ARTIST = "ARTIST"
}

export class User extends AggregateRoot {
  subscriptions: UserArtist[];
  role: UserRole;

  constructor(
    public email: string,
    public login: string,
    public passwordHash: string,
    public avatar?: string
  ) {
    super();

    this.checkEmail(email);

    this.subscriptions = [];
    this.role = UserRole.LISTENER;
  }

  public checkEmail(email: string): void {
    if (!email.includes("@") && !email.includes(".")) {
      throw new BadRequestException("Invalid email format");
    }
  }

  public isSubsribed(artistId: string): boolean {
    return this.subscriptions.some((item) => item.artistId === artistId);
  }

  public subscribe(artistId: string): void {
    if (this.isSubsribed(artistId)) {
      throw new BadRequestException("Already subscribed to this artist");
    }

    const sub = new UserArtist(artistId, this.id);
    this.subscriptions.push(sub);
  }

  public unsubscribe(artistId: string): void {
    if (!this.isSubsribed(artistId)) {
      throw new BadRequestException("Not subscribed to this artist");
    }

    this.subscriptions = this.subscriptions.filter((item) => item.artistId !== artistId);
  }

  public changePassword(newPasswordHash: string): void {
    this.passwordHash = newPasswordHash;
  }

  public setRole(newRole: UserRole): void {
    this.role = newRole;
  }
}
