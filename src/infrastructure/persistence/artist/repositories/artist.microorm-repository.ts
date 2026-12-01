import type { EntityManager } from "@mikro-orm/postgresql";
import type { IArtistRepository } from "../../../../domain/artist/artist.repository.i";
import { Artist } from "../../../../domain/artist/entities/artist.entity";

export class MicroOrmArtistRepository implements IArtistRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Artist | null> {
    const artist = await this.em.findOne(Artist, { id });
    if (!artist) return null;

    return artist;
  }

  public async save(artist: Artist): Promise<void> {
    this.em.persist(artist);
    await this.em.flush();
  }

  public async delete(artist: Artist): Promise<void> {
    this.em.remove(artist);
    await this.em.flush();
  }
}
