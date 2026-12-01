import type { AlbumFactory } from "../../../../domain/album/album.factory.js";
import type { IAlbumRepository } from "../../../../domain/album/album.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { CreateAlbumCommand } from "./create-album.command.js";

export class CreateAlbumHandler implements Command {
  constructor(
    private readonly albumRepo: IAlbumRepository,
    private readonly albumFactory: AlbumFactory
  ) {}

  public async handle(dto: CreateAlbumCommand): Promise<string> {
    const album = await this.albumFactory.create({
      title: dto.title,
      releaseYear: new Date(dto.releaseYear, 0, 1),
      artistId: dto.artistId,
      albumCoverUrl: dto.coverUrl
    });

    await this.albumRepo.save(album);

    return album.id;
  }
}
