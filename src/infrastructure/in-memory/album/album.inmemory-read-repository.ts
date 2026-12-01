import type { IAlbumReadRepository } from "../../../application/album/ports/album.read-repository.i.js";
import type { GetAlbumTracksDtoRes } from "../../../application/album/queries/get-album-with-tracks/get-album-with-tracks.dto-res.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryAlbumReadRepository implements IAlbumReadRepository {
  public async getAlbumWithTracks(albumId: string): Promise<GetAlbumTracksDtoRes | null> {
    const album = InMemoryDbMock.albums.find((item) => item.id === albumId);
    if (!album) return null;

    const artist = InMemoryDbMock.artists.find((item) => item.id === album.artistId);
    if (!artist) return null;

    const tracks = InMemoryDbMock.tracks
      .filter((track) => track.albumId === album.id)
      .map((track) => ({
        title: track.title,
        views: track.views,
        trackId: track.id
      }));

    return {
      title: album.title,
      releaseDate: album.releaseDate,
      artistName: artist.name,
      imageUrl: album.imgUrl,
      tracks
    };
  }
}
