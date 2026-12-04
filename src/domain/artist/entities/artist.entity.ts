import { BadRequestException } from "../../common/domain-errors/bad-request.exception";
import { AggregateRoot } from "../../common/domain-objects/aggregate";
import { SocialLink } from "./social-link.entity";

export class Artist extends AggregateRoot {
  socialLinks: SocialLink[];

  constructor(
    public name: string,
    public bio: string,
    public photoUrl: string,
    public verified: boolean = false,
    public userId: string
  ) {
    super();
    this.socialLinks = [];

    this.checkNameLength();
  }

  public updateProfile(name: string, bio: string, photoUrl: string): void {
    this.checkNameLength();
    this.name = name;
    this.bio = bio;
    this.photoUrl = photoUrl;
  }

  public checkNameLength(): void {
    if (this.name.length < 3 || this.name.length > 20) {
      throw new BadRequestException("Artist name must be between 3 and 10 characters");
    }
  }

  public addSocialLink(platform: string, url: string): void {
    if (this.socialLinks.some((link) => link.platform === platform)) {
      throw new BadRequestException(`Social link for ${platform} already exists`);
    }

    const socialLink = new SocialLink(platform, url, this.id);
    this.socialLinks.push(socialLink);
  }

  public removeSocialLink(platform: string): void {
    if (!this.socialLinks.some((link) => link.platform === platform)) {
      throw new BadRequestException(`Social link for ${platform} not found`);
    }

    this.socialLinks = this.socialLinks.filter((link) => link.platform !== platform);
  }

  public verify(): void {
    this.verified = true;
  }

  public unverify(): void {
    this.verified = false;
  }
}
