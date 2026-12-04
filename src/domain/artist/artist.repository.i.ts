import type { Artist } from "./entities/artist.entity";

export interface IArtistRepository {
  findById(id: string): Promise<Artist | null>;
  findByUserId(userId: string): Promise<Artist | null>;
  save(artist: Artist): Promise<void>;
  delete(artist: Artist): Promise<void>;
}
