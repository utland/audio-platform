import type { Artist } from "../../../domain/artist/entities/artist.entity.js";
import type { IArtistRepository } from "../../../domain/artist/artist.repository.i.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryArtistRepository implements IArtistRepository {
  findByUserId(userId: string): Promise<Artist | null> {
    throw new Error("Method not implemented.");
  }
  public async findById(id: string): Promise<Artist | null> {
    return InMemoryDbMock.artists.find((artist) => artist.id === id) ?? null;
  }

  public async save(artist: Artist): Promise<void> {
    const index = InMemoryDbMock.artists.findIndex((item) => item.id === artist.id);
    if (index >= 0) {
      InMemoryDbMock.artists[index] = artist;
      return;
    }

    InMemoryDbMock.artists.push(artist);
  }

  public async delete(artist: Artist): Promise<void> {
    const index = InMemoryDbMock.artists.findIndex((item) => item.id === artist.id);
    if (index >= 0) InMemoryDbMock.artists.splice(index, 1);
  }
}
