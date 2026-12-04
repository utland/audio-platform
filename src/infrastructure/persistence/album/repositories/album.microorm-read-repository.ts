import { sql, type EntityManager } from "@mikro-orm/postgresql";
import { AlbumReadMapper } from "./album.read-mapper";
import type { IAlbumReadRepository } from "../../../../application/album/ports/album.read-repository.i";
import type { GetAlbumTracksDtoRes } from "../../../../application/album/queries/get-album-with-tracks/get-album-with-tracks.dto-res";

export class MicroOrmAlbumReadRepository implements IAlbumReadRepository {
  constructor(private readonly em: EntityManager) {}
  public async getAlbumWithTracks(
    albumId: string,
    artistId?: string
  ): Promise<GetAlbumTracksDtoRes | null> {
    console.log(albumId);
    const query = `
            SELECT 
                a.id as "albumId",
                a.title as "albumTitle",
                a.release_date as "releaseDate",
                a.artist_id as "albumArtistId",
                a.img_url as "imageUrl",
                a.is_closed as "isClosed",
                ar.name as "artistName",
                t.id as "trackId",
                t.title as "trackTitle",
                t.views as "trackViews"
            FROM albums a
            LEFT JOIN artists ar ON a.artist_id = ar.id
            LEFT JOIN tracks t ON a.id = t.album_id
            WHERE a.id = '${albumId}'
            ORDER BY t.title ASC
        `;

    const result = await this.em.getConnection().execute(query);
    console.log(result);
    if (!result || result.length === 0) return null;

    return AlbumReadMapper.mapToGetAlbumWithTracks(result);
  }
}
