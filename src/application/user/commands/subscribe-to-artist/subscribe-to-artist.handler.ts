import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i";
import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { Command } from "../../../common/interfaces/command.i";
import type { SubscribeToArtistCommand } from "./subscribe-to-artist.command";

export class SubscribeToArtistHandler implements Command {
  constructor(private readonly userRepo: IUserRepository) {}

  public async handle(dto: SubscribeToArtistCommand): Promise<void> {
    const { userId, artistId } = dto;

    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException("User not found");

    user.subscribe(artistId);
    await this.userRepo.save(user);
  }
}
