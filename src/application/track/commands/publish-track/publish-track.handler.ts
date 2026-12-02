import type { TrackFactory } from "../../../../domain/track/track.factory.js";
import type { ITrackRepository } from "../../../../domain/track/track.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { PublishTrackCommand } from "./publish-track.command.js";

export class PublishTrackHandler implements Command {
  constructor(
    private readonly trackRepo: ITrackRepository,
    private readonly trackFactory: TrackFactory
  ) {}

  public async handle(dto: PublishTrackCommand): Promise<string> {
    const track = await this.trackFactory.create({
      title: dto.title,
      duration: dto.durationSec,
      views: 0,
      albumId: dto.albumId,
      artistId: dto.artistId,
      audioUrl: dto.audioUrl
    });

    await this.trackRepo.save(track);

    return track.id;
  }
}
