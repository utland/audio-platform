import type { EntityManager } from "@mikro-orm/postgresql";
import type { ITrackReadRepository } from "../../../../application/track/ports/track.read-repository";
import type { ListenTrackAudioDtoRes } from "../../../../application/track/queries/listen-track-audio/listen-track-audio.dto-res";
import { TrackReadMapper } from "./track.read-mapper";

export class MicroOrmTrackReadRepository implements ITrackReadRepository {
  constructor(private readonly em: EntityManager) {}

  public async getTrackForListening(trackId: string): Promise<ListenTrackAudioDtoRes | null> {
    const query = `
            SELECT 
                t.title,
                t.audio_url as "audioUrl",
                a.title as "albumName",
                a.album_img_url as "albumImageUrl",
                ar.name as "artistName"
            FROM track t
            LEFT JOIN album a ON t.album_id = a.id
            LEFT JOIN artist ar ON t.artist_id = ar.id
            WHERE t.id = $1
        `;

    const result = await this.em.getConnection().execute(query, [trackId]);
    if (!result || result.length === 0) return null;

    return TrackReadMapper.mapToGetTrackForListening(result);
  }
}
