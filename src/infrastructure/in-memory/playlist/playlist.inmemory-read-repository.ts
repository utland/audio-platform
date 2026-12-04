import type { IPlaylistReadRepository } from "../../../application/playlist/ports/playlist.read-repository.i.js";
import type { GetPlaylistTracksDtoRes } from "../../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.dto-res.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryPlaylistReadRepository implements IPlaylistReadRepository {
  public async getPlaylistTracks(playlistId: string): Promise<GetPlaylistTracksDtoRes | null> {
    const playlist = InMemoryDbMock.playlists.find((item) => item.id === playlistId);
    if (!playlist) return null;

    const tracks = playlist.tracks
      .map((playlistTrack) => {
        const trackId = playlistTrack.trackId ?? playlistTrack.id;
        const track = InMemoryDbMock.tracks.find((item) => item.id === trackId);
        if (!track) return null;

        return {
          title: track.title,
          views: track.views,
          trackId: track.id
        };
      })
      .filter((track): track is NonNullable<typeof track> => track !== null);

    const result: GetPlaylistTracksDtoRes = {
      name: playlist.name,
      ownerId: playlist.ownerId,
      isPublic: playlist.isPublic,
      tracks,
      imgUrl: ""
    };

    if (playlist.imgUrl !== undefined) result.imgUrl = playlist.imgUrl;

    return result;
  }
}
