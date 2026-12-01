import type { Track } from "../../../domain/track/entities/track.entity.js";
import type { ITrackRepository } from "../../../domain/track/track.repository.i.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryTrackRepository implements ITrackRepository {
  public async findById(id: string): Promise<Track | null> {
    return InMemoryDbMock.tracks.find((track) => track.id === id) ?? null;
  }

  public async findByAlbumId(albumId: string): Promise<Track[]> {
    return InMemoryDbMock.tracks.filter((track) => track.albumId === albumId);
  }

  public async save(track: Track): Promise<void> {
    const index = InMemoryDbMock.tracks.findIndex((item) => item.id === track.id);
    if (index >= 0) {
      InMemoryDbMock.tracks[index] = track;
      return;
    }

    InMemoryDbMock.tracks.push(track);
  }

  public async delete(id: string): Promise<void> {
    const index = InMemoryDbMock.tracks.findIndex((track) => track.id === id);
    if (index >= 0) InMemoryDbMock.tracks.splice(index, 1);
  }
}
