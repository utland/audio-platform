import { type EntityManager } from "@mikro-orm/postgresql";
import type { IArtistRepository } from "../../../../domain/artist/artist.repository.i";
import { Artist } from "../../../../domain/artist/entities/artist.entity";
import { SocialLink } from "../../../../domain/artist/entities/social-link.entity";

export class MicroOrmArtistRepository implements IArtistRepository {
  constructor(private readonly em: EntityManager) {}

  public async findByUserId(userId: string): Promise<Artist | null> {
    const artist = await this.em.findOne(Artist, { userId });
    if (!artist) return null;

    const socials = await this.em.find(SocialLink, { artistId: artist.id });
    artist.socialLinks = socials;

    return artist;
  }

  public async findById(id: string): Promise<Artist | null> {
    const artist = await this.em.findOne(Artist, { id });
    if (!artist) return null;

    const socials = await this.em.find(SocialLink, { artistId: artist.id });
    artist.socialLinks = socials;

    return artist;
  }

  public async save(artist: Artist): Promise<void> {
    await this.em.nativeDelete(SocialLink, {
      artistId: artist.id,
      id: { $nin: artist.socialLinks.map((t) => t.id) }
    });

    this.em.persist([artist, ...artist.socialLinks]);

    await this.em.flush();
  }

  public async delete(artist: Artist): Promise<void> {
    this.em.remove(artist);
    await this.em.flush();
  }
}
