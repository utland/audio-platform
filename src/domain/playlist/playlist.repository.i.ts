import type { Playlist } from "./playlist.entity.js";

export interface IPlaylistRepository {
    findById(id: string): Promise<Playlist | null>;
    save(playlist: Playlist): Promise<void>;
    delete(playlist: Playlist): Promise<void>;
}
