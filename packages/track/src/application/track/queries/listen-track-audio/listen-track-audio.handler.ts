import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import { Query } from "../../../common/interfaces/query.i.js";
import { ITrackReadRepository } from "../../ports/track.read-repository.js";
import { ListenTrackAudioDtoRes } from "./listen-track-audio.dto-res.js";
import { ListenTrackAudioQuery } from "./listen-track-audio.query.js";

export class ListenTrackAudioHandler implements Query {
  constructor(private readonly trackReadRepo: ITrackReadRepository) {}

  public async handle({ trackId }: ListenTrackAudioQuery): Promise<ListenTrackAudioDtoRes> {
    const track = await this.trackReadRepo.getTrackForListening(trackId);
    if (!track) throw new NotFoundException("Track not found");

    return track;
  }
}
