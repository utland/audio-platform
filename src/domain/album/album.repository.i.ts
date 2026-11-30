import type { Album } from "./album.entity.js";

export interface IAlbumRepository {
    findById(id: string): Promise<Album | null>;
    save(album: Album): Promise<void>;
    delete(album: Album): Promise<void>;
}
