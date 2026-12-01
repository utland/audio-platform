import type { GetAlbumTracksDtoRes } from "../queries/get-album-with-tracks/get-album-with-tracks.dto-res";

export interface IAlbumReadRepository {
  getAlbumWithTracks(albumId: string): Promise<GetAlbumTracksDtoRes | null>;
}
