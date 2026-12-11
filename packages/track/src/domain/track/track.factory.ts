import { NotFoundException } from "../common/domain-errors/not-found.exception.js";
import { DomainFactory } from "../common/interfaces/domain-factory.i.js";
import { IAlbumRepository } from "../common/interfaces/album.repository.i.js";
import { Track } from "./entities/track.entity.js";

type TrackFactoryArgs = {
  title: string;
  duration: number;
  views: number;
  albumId: string;
  audioUrl: string;
};

export class TrackFactory implements DomainFactory<Track> {
  constructor(private readonly albumRepository: IAlbumRepository) {}

  public async create(args: TrackFactoryArgs): Promise<Track> {
    const { title, duration, views, albumId, audioUrl } = args;

    const album = await this.albumRepository.findById(albumId);
    if (!album) throw new NotFoundException("Album not found");

    return new Track(title, duration, views, albumId, album.artistId, audioUrl);
  }
}
