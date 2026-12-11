import type { EntityManager } from "@mikro-orm/postgresql";
import { TrackReadMapper } from "./track.read-mapper";
import type { ITrackReadRepository, ListenTrackAudioDtoRes } from "@audio-platform/track";

export class MicroOrmTrackReadRepository implements ITrackReadRepository {
  constructor(private readonly em: EntityManager) {}

  public async getTrackForListening(trackId: string): Promise<ListenTrackAudioDtoRes | null> {
    const query = `
            SELECT 
                t.title,
                t.audio_url as "audioUrl",
                a.title as "albumName",
                a.img_url as "albumImageUrl",
                ar.name as "artistName"
            FROM tracks t
            LEFT JOIN albums a ON t.album_id = a.id
            LEFT JOIN artists ar ON t.artist_id = ar.id
            WHERE t.id = ?
        `;

    const result = await this.em.getConnection().execute(query, [trackId]);
    if (!result || result.length === 0) return null;

    return TrackReadMapper.mapToGetTrackForListening(result);
  }
}
