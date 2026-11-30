import type { Artist } from "./artist.entity.js";

export interface IArtistRepository {
    findById(id: string): Promise<Artist | null>;
    save(artist: Artist): Promise<void>;
    delete(artist: Artist): Promise<void>;
}
