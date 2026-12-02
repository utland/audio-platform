import type { EntityManager } from "@mikro-orm/postgresql";
import type { IPlaylistRepository } from "../../../../domain/playlist/playlist.repository.i";
import { Playlist } from "../../../../domain/playlist/entity/playlist.entity";

export class MicroOrmPlaylistRepository implements IPlaylistRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Playlist | null> {
    const playlist = await this.em.findOne(Playlist, { id });
    if (!playlist) return null;

    return playlist;
  }

  public async save(playlist: Playlist): Promise<void> {
    this.em.persist(playlist);
    await this.em.flush();
  }

  public async delete(playlist: Playlist): Promise<void> {
    this.em.remove(playlist);
    await this.em.flush();
  }
}
