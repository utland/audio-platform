import type { Album } from "../../domain/album/album.entity.js";
import type { IAlbumRepository } from "../../domain/album/album.repository.i.js";


export class InMemoryAlbumRepository implements IAlbumRepository {
    public async findById(id: string): Promise<Album | null> {
        return null;
    }

    public async save(album: Album): Promise<void> {}

    public async delete(album: Album): Promise<void> {}
}
