import { ListenTrackAudioDtoRes } from "../queries/listen-track-audio/listen-track-audio.dto-res.js";

export interface ITrackReadRepository {
  getTrackForListening(trackId: string): Promise<ListenTrackAudioDtoRes | null>;
}
