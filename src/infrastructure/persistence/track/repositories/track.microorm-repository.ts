import type { EntityManager } from "@mikro-orm/postgresql";
import type { ITrackRepository } from "../../../../domain/track/track.repository.i";
import { Track } from "../../../../domain/track/entities/track.entity";

export class MicroOrmTrackRepository implements ITrackRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Track | null> {
    const track = await this.em.findOne(Track, { id }, { populate: ["users"] });
    if (!track) return null;

    return track;
  }

  public async findByAlbumId(albumId: string): Promise<Track[]> {
    const tracks = await this.em.find(Track, { albumId });
    return tracks;
  }

  public async save(track: Track): Promise<void> {
    this.em.persist(track);
    await this.em.flush();
  }

  public async delete(id: string): Promise<void> {
    const track = await this.findById(id);
    if (track) {
      this.em.remove(track);
      await this.em.flush();
    }
  }
}
