import type { EntityManager } from "@mikro-orm/postgresql";
import { AlbumReadMapper } from "./album.read-mapper";
import type { IAlbumReadRepository } from "../../../../application/album/ports/album.read-repository.i";
import type { GetAlbumTracksDtoRes } from "../../../../application/album/queries/get-album-with-tracks/get-album-with-tracks.dto-res";

export class MicroOrmAlbumReadRepository implements IAlbumReadRepository {
  constructor(private readonly em: EntityManager) {}
  public async getAlbumWithTracks(
    albumId: string,
    artistId?: string
  ): Promise<GetAlbumTracksDtoRes | null> {
    const query = `
            SELECT 
                a.id as "albumId",
                a.title as "albumTitle",
                a.release_date as "releaseDate",
                a.artist_id as "albumArtistId",
                a.album_img_url as "imageUrl",
                a.is_closed as "isClosed",
                ar.name as "artistName",
                t.id as "trackId",
                t.title as "trackTitle",
                t.views as "trackViews"
            FROM album a
            LEFT JOIN artist ar ON a.artist_id = ar.id
            LEFT JOIN track t ON a.id = t.album_id
            WHERE a.id = $1
            ORDER BY t.title ASC
        `;

    const result = await this.em.getConnection().execute(query, [albumId]);
    if (!result || result.length === 0) return null;

    const album = result[0] as any;
    if (album.isClosed && album.albumArtistId !== artistId) {
      return null;
    }

    return AlbumReadMapper.mapToGetAlbumWithTracks(result);
  }
}
