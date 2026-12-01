import type { Track } from "./entities/track.entity";

export interface ITrackRepository {
  findById(id: string): Promise<Track | null>;
  findByAlbumId(albumId: string): Promise<Track[]>;
  save(track: Track): Promise<void>;
  delete(id: string): Promise<void>;
}
