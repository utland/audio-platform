import type { IAlbumRepository } from "../album/album.repository.i";
import type { IArtistRepository } from "../artist/artist.repository.i";
import { NotFoundException } from "../common/domain-errors/not-found.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { Track } from "./entities/track.entity";

type TrackFactoryArgs = {
  title: string;
  duration: number;
  views: number;
  albumId: string;
  artistId: string;
  audioUrl: string;
};

export class TrackFactory implements DomainFactory<Track> {
  constructor(
    private readonly albumRepository: IAlbumRepository,
    private readonly artistRepository: IArtistRepository
  ) {}

  public async create(args: TrackFactoryArgs): Promise<Track> {
    const { title, duration, views, albumId, artistId, audioUrl } = args;

    const album = await this.albumRepository.findById(albumId);
    if (!album) throw new NotFoundException("Album not found");

    const artist = await this.artistRepository.findById(artistId);
    if (!artist) throw new NotFoundException("Artist not found");

    return new Track(title, duration, views, albumId, artistId, audioUrl);
  }
}
