import type { Track } from "./track.entity.js";

export interface ITrackRepository {
    findById(id: string): Promise<Track | null>;
    findByAlbumId(albumId: string): Promise<Track[]>; 
    save(track: Track): Promise<void>;
    delete(id: string): Promise<void>;
}