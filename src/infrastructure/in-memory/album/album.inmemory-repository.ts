import type { Album } from "../../../domain/album/album.entity.js";
import type { IAlbumRepository } from "../../../domain/album/album.repository.i.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryAlbumRepository implements IAlbumRepository {
  public async findById(id: string): Promise<Album | null> {
    return InMemoryDbMock.albums.find((album) => album.id === id) ?? null;
  }

  public async save(album: Album): Promise<void> {
    const index = InMemoryDbMock.albums.findIndex((item) => item.id === album.id);
    if (index >= 0) {
      InMemoryDbMock.albums[index] = album;
      return;
    }

    InMemoryDbMock.albums.push(album);
  }

  public async delete(album: Album): Promise<void> {
    const index = InMemoryDbMock.albums.findIndex((item) => item.id === album.id);
    if (index >= 0) InMemoryDbMock.albums.splice(index, 1);
  }
}
