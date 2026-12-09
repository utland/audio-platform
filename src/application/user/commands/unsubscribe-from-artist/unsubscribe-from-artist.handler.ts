import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i";
import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { Command } from "../../../common/interfaces/command.i";
import type { UnsubscribeFromArtistCommand } from "./unsubscribe-from-artist.command";

export class UnsubscribeFromArtistHandler implements Command {
  constructor(private readonly userRepo: IUserRepository) {}

  public async handle(dto: UnsubscribeFromArtistCommand): Promise<void> {
    const { userId, artistId } = dto;

    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException("User not found");

    user.unsubscribe(artistId);
    await this.userRepo.save(user);
  }
}
