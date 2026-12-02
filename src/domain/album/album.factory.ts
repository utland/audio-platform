import type { IArtistRepository } from "../artist/artist.repository.i";
import { NotFoundException } from "../common/domain-errors/not-found.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { Album } from "./album.entity";

type CreateAlbumArgs = {
  title: string;
  releaseYear: Date;
  artistId: string;
  albumCoverUrl: string;
};

export class AlbumFactory implements DomainFactory<Album> {
  constructor(private readonly artistRepository: IArtistRepository) {}

  public async create(args: CreateAlbumArgs): Promise<Album> {
    const { title, releaseYear, artistId, albumCoverUrl } = args;

    const artist = await this.artistRepository.findById(artistId);
    if (!artist) throw new NotFoundException("Artist not found");

    return new Album(title, releaseYear, artistId, albumCoverUrl);
  }
}
