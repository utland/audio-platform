import {
  GetPlaylistTracksDtoRes,
  TrackBriefInfoDto
} from "../../../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.dto-res";

export class PlaylistReadMapper {
  static mapToGetPlaylistTracks(rows: any[]): GetPlaylistTracksDtoRes {
    const dto = new GetPlaylistTracksDtoRes();

    const firstRow = rows[0];
    dto.name = firstRow.name;
    dto.ownerId = firstRow.ownerId;
    dto.isPublic = firstRow.isPublic;
    dto.imgUrl = firstRow.imgUrl;

    dto.tracks = rows
      .filter((row: any) => row.trackId !== null)
      .map((row: any) => ({
        trackId: row.trackId,
        title: row.trackTitle,
        views: parseInt(row.views, 10)
      })) as TrackBriefInfoDto[];

    return dto;
  }
}
