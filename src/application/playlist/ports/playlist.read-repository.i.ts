import type { GetPlaylistTracksDtoRes } from "../queries/get-playlist-tracks/get-playlist-tracks.dto-res";

export interface IPlaylistReadRepository {
  getPlaylistTracks(playlistId: string): Promise<GetPlaylistTracksDtoRes | null>;
}
