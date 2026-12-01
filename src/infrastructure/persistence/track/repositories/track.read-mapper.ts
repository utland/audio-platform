import { ListenTrackAudioDtoRes } from "../../../../application/track/queries/listen-track-audio/listen-track-audio.dto-res";

export class TrackReadMapper {
  static mapToGetTrackForListening(rows: any): ListenTrackAudioDtoRes {
    const dto = new ListenTrackAudioDtoRes();

    const row = rows[0] as any;
    dto.title = row.title;
    dto.audioUrl = row.audioUrl;
    dto.albumName = row.albumName || "";
    dto.albumImageUrl = row.albumImageUrl || "";
    dto.artistName = row.artistName || "";

    return dto;
  }
}
