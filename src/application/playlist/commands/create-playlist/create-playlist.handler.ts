import type { PlaylistFactory } from "../../../../domain/playlist/playlist.factory.js";
import type { IPlaylistRepository } from "../../../../domain/playlist/playlist.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { CreatePlaylistCommand } from "./create-playlist.command.js";

export class CreatePlaylistHandler implements Command {
  constructor(
    private readonly playlistRepo: IPlaylistRepository,
    private readonly playlistFactory: PlaylistFactory
  ) {}

  public async handle(dto: CreatePlaylistCommand): Promise<string> {
    const playlist = await this.playlistFactory.create({
      name: dto.title,
      ownerId: dto.ownerId,
      imgUrl: dto.imgUrl,
      isPublic: dto.isPublic
    });

    await this.playlistRepo.save(playlist);

    return playlist.id;
  }
}
