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
  audioUrl: string;
};

export class TrackFactory implements DomainFactory<Track> {
  constructor(
    private readonly albumRepository: IAlbumRepository,
    private readonly artistRepository: IArtistRepository
  ) {}

  public async create(args: TrackFactoryArgs): Promise<Track> {
    const { title, duration, views, albumId, audioUrl } = args;

    const album = await this.albumRepository.findById(albumId);
    if (!album) throw new NotFoundException("Album not found");

    return new Track(title, duration, views, albumId, album.artistId, audioUrl);
  }
}
