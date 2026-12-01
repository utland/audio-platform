import { ForbiddenException } from "../common/domain-errors/forbidden.exception";
import { NotFoundException } from "../common/domain-errors/not-found.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { UserRole } from "../user/entities/user.entity";
import type { IUserRepository } from "../user/user.repository.i";
import { Artist } from "./entities/artist.entity";

type ArtistFactoryArgs = {
  userId: string;
  name: string;
  bio: string;
  photoUrl: string;
  verified?: boolean;
};

export class ArtistFactory implements DomainFactory<Artist> {
  constructor(private readonly userRepo: IUserRepository) {}

  public async create(args: ArtistFactoryArgs): Promise<Artist> {
    const { userId, name, bio, photoUrl, verified = false } = args;

    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException("User not found");

    if (user.role === UserRole.ARTIST) {
      throw new ForbiddenException("This user is not a artist");
    }

    return new Artist(name, bio, photoUrl, verified, userId);
  }
}
