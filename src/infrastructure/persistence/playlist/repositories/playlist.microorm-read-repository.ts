import type { EntityManager } from "@mikro-orm/postgresql";
import { PlaylistReadMapper } from "./playlist.read-mapper";
import type { IPlaylistReadRepository } from "../../../../application/playlist/ports/playlist.read-repository.i";
import type { GetPlaylistTracksDtoRes } from "../../../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.dto-res";

export class MicroOrmPlaylistReadRepository implements IPlaylistReadRepository {
  constructor(private readonly em: EntityManager) {}

  public async getPlaylistTracks(playlistId: string): Promise<GetPlaylistTracksDtoRes | null> {
    const query = `
        SELECT
        p.id,
        p.name,
        p.owner_id AS "ownerId",
        p.is_public AS "isPublic",
        p.img_url AS "imgUrl",
        t.id AS "trackId",
        t.title AS "trackTitle",
        t.views
      FROM playlists p
      LEFT JOIN playlist_tracks pt ON pt.playlist_id = p.id
      LEFT JOIN tracks t ON t.id = pt.track_id
      WHERE p.id = ?
      ORDER BY pt.date_added ASC NULLS LAST
    `;

    const result = await this.em.getConnection().execute(query, [playlistId]);
    if (!result || result.length === 0) return null;

    return PlaylistReadMapper.mapToGetPlaylistTracks(result);
  }
}
