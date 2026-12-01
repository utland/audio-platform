import {
  GetAlbumTracksDtoRes,
  TrackBriefInfo
} from "../../../../application/album/queries/get-album-with-tracks/get-album-with-tracks.dto-res";

export class AlbumReadMapper {
  static mapToGetAlbumWithTracks(rows: any[]): GetAlbumTracksDtoRes {
    const dto = new GetAlbumTracksDtoRes();

    const firstRow = rows[0];
    dto.title = firstRow.albumTitle;
    dto.releaseDate = new Date(firstRow.releaseDate);
    dto.artistName = firstRow.artistName;
    dto.imageUrl = firstRow.imageUrl;
    dto.tracks = rows
      .filter((row: any) => row.trackId !== null)
      .map((row: any) => ({
        trackId: row.trackId,
        title: row.trackTitle,
        views: parseInt(row.trackViews, 10)
      })) as TrackBriefInfo[];

    return dto;
  }
}
