import type { Track } from "../../domain/track/track.entity.js";
import type { ITrackRepository } from "../../domain/track/track.repository.i.js";


export class MicroOrmTrackRepository implements ITrackRepository {
    public async findById(id: string): Promise<Track | null> {
        return null
    }

    public async findByAlbumId(albumId: string): Promise<Track[]> {
        return [];
    }

    public async save(track: Track): Promise<void> {}

    public async delete(id: string): Promise<void> {}
}