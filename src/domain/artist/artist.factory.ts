import { BadRequestException } from "../common/domain-errors/bad-request.exception";
import { ForbiddenException } from "../common/domain-errors/forbidden.exception";
import { NotFoundException } from "../common/domain-errors/not-found.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { User, UserRole } from "../user/entities/user.entity";
import type { IUserRepository } from "../user/ports/user.repository.i";
import { Artist } from "./entities/artist.entity";

type ArtistFactoryArgs = {
  user: User;
  name: string;
  bio: string;
  photoUrl: string;
  verified?: boolean;
};

export class ArtistFactory implements DomainFactory<Artist> {
  constructor(private readonly userRepo: IUserRepository) {}

  public async create(args: ArtistFactoryArgs): Promise<Artist> {
    const { user, name, bio, photoUrl, verified = false } = args;

    return new Artist(name, bio, photoUrl, verified, user.id);
  }
}
