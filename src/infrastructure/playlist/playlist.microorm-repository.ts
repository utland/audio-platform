import type { Playlist } from "../../domain/playlist/playlist.entity.js";
import type { IPlaylistRepository } from "../../domain/playlist/playlist.repository.i.js";


export class InMemoryPlaylistRepository implements IPlaylistRepository {
    constructor() {}

    public async findById(id: string): Promise<Playlist | null> {
        return null;
    }

    public async save(playlist: Playlist): Promise<void> {}

    public async delete(playlist: Playlist): Promise<void> {}
}
