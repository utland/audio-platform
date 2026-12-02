import type { ITrackReadRepository } from "../../../application/track/ports/track.read-repository.js";
import type { ListenTrackAudioDtoRes } from "../../../application/track/queries/listen-track-audio/listen-track-audio.dto-res.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryTrackReadRepository implements ITrackReadRepository {
  public async getTrackForListening(trackId: string): Promise<ListenTrackAudioDtoRes | null> {
    const track = InMemoryDbMock.tracks.find((item) => item.id === trackId);
    if (!track) return null;

    const album = InMemoryDbMock.albums.find((item) => item.id === track.albumId);
    if (!album) return null;

    const artist = InMemoryDbMock.artists.find((item) => item.id === track.artistId);
    if (!artist) return null;

    return {
      title: track.title,
      albumName: album.title,
      albumImageUrl: album.imgUrl,
      audioUrl: track.audioUrl,
      artistName: artist.name
    };
  }
}
