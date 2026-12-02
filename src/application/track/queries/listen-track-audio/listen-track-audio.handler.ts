import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { Query } from "../../../common/interfaces/query.i";
import type { ITrackReadRepository } from "../../ports/track.read-repository";
import type { ListenTrackAudioQuery } from "./listen-track-audio.query";
import type { ListenTrackAudioDtoRes } from "./listen-track-audio.dto-res";

export class ListenTrackAudioHandler implements Query {
  constructor(private readonly trackReadRepo: ITrackReadRepository) {}

  public async handle({ trackId }: ListenTrackAudioQuery): Promise<ListenTrackAudioDtoRes> {
    const track = await this.trackReadRepo.getTrackForListening(trackId);
    if (!track) throw new NotFoundException("Track not found");

    return track;
  }
}
