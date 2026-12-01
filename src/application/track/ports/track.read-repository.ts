import type { ListenTrackAudioDtoRes } from "../queries/listen-track-audio/listen-track-audio.dto-res";

export interface ITrackReadRepository {
  getTrackForListening(trackId: string): Promise<ListenTrackAudioDtoRes | null>;
}
