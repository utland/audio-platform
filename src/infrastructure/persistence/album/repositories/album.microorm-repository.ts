import type { EntityManager } from "@mikro-orm/postgresql";
import type { IAlbumRepository } from "../../../../domain/album/album.repository.i";
import { Album } from "../../../../domain/album/album.entity";

export class MicroOrmAlbumRepository implements IAlbumRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Album | null> {
    const album = await this.em.findOne(Album, { id });
    if (!album) return null;

    return album;
  }

  public async save(album: Album): Promise<void> {
    this.em.persist(album);
    await this.em.flush();
  }

  public async delete(album: Album): Promise<void> {
    this.em.remove(album);
    await this.em.flush();
  }
}
