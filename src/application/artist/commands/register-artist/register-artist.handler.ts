import type { ArtistFactory } from "../../../../domain/artist/artist.factory.js";
import type { IArtistRepository } from "../../../../domain/artist/artist.repository.i.js";
import { ConflictException } from "../../../../domain/common/domain-errors/conflict.exception.js";
import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { UnitOfWorkPort } from "../../../../domain/common/interfaces/unit-of-work.i.js";
import { UserRole } from "../../../../domain/user/entities/user.entity.js";
import type { IUserRepository } from "../../../../domain/user/user.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { RegisterArtistCommand } from "./register-artist.command.js";

export class RegisterArtistHandler implements Command {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly artistRepo: IArtistRepository,
    private readonly unitOfWork: UnitOfWorkPort,
    private readonly artistFactory: ArtistFactory
  ) {}

  async handle(command: RegisterArtistCommand) {
    return this.unitOfWork.execute(async () => {
      const { login, stageName, bio, photoUrl } = command;

      const user = await this.userRepo.findByLogin(login);
      if (!user) throw new NotFoundException("User not found");
      if (user.role === UserRole.ARTIST) {
        throw new ConflictException("User is already an artist");
      }

      user.setRole(UserRole.ARTIST);
      await this.userRepo.save(user);

      const artist = await this.artistFactory.create({
        userId: user.id,
        name: stageName,
        bio,
        photoUrl
      });
      await this.artistRepo.save(artist);

      return user.id;
    });
  }
}
