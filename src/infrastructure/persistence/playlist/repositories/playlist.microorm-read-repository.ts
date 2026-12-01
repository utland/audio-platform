import type { EntityManager } from "@mikro-orm/postgresql";
import { PlaylistReadMapper } from "./playlist.read-mapper";
import type { IPlaylistReadRepository } from "../../../../application/playlist/ports/playlist.read-repository.i";
import type { GetPlaylistTracksDtoRes } from "../../../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.dto-res";

export class MicroOrmPlaylistReadRepository implements IPlaylistReadRepository {
  constructor(private readonly em: EntityManager) {}

  public async getPlaylistTracks(playlistId: string): Promise<GetPlaylistTracksDtoRes | null> {
    const query = `
            SELECT 
                p.name,
                p.owner_id as "ownerId",
                p.is_public as "isPublic",
                p.img_url as "imgUrl",
                p.tracks,
                t.id as "trackId",
                t.title as "trackTitle",
                t.views
            FROM playlist p
            LEFT JOIN LATERAL (
                SELECT id, title, views
                FROM track
                WHERE id = ANY(p.tracks)
            ) t ON true
            WHERE p.id = $1
            ORDER BY ARRAY_POSITION(p.trackIds, t.id) NULLS LAST
        `;

    const result = await this.em.getConnection().execute(query, [playlistId]);
    if (!result || result.length === 0) return null;

    return PlaylistReadMapper.mapToGetPlaylistTracks(result);
  }
}
