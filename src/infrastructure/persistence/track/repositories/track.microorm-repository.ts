import { Collection, type EntityManager } from "@mikro-orm/postgresql";
import type { ITrackRepository } from "../../../../domain/track/track.repository.i";
import { Track } from "../../../../domain/track/entities/track.entity";
import { TrackUser } from "../../../../domain/track/entities/track-user.entity";

export class MicroOrmTrackRepository implements ITrackRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Track | null> {
    const track = await this.em.findOne(Track, { id });
    if (!track) return null;

    track.users = await this.em.find(TrackUser, { trackId: track.id });

    return track;
  }

  public async findByAlbumId(albumId: string): Promise<Track[]> {
    const tracks = await this.em.find(Track, { albumId });
    return tracks;
  }

  public async save(track: Track): Promise<void> {
    await this.em.nativeDelete(TrackUser, {
      trackId: track.id,
      id: { $nin: track.users.map((t) => t.id) }
    });

    this.em.persist([track, ...track.users]);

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
