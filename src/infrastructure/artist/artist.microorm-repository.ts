import type { Artist } from "../../domain/artist/artist.entity.js";
import type { IArtistRepository } from "../../domain/artist/artist.repository.i.js";


export class InMemoryArtistRepository implements IArtistRepository {
    public async findById(id: string): Promise<Artist | null> {
        return null;
    }

    public async save(artist: Artist): Promise<void> {}

    public async delete(artist: Artist): Promise<void> {}
}
