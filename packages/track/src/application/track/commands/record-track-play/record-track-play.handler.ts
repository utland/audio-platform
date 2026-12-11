import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { ITrackRepository } from "../../../../domain/track/track.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { RecordTrackPlayCommand } from "./record-track-play.command.js";

export class RecordTrackPlayHandler implements Command {
  constructor(private readonly trackRepo: ITrackRepository) {}

  public async handle(dto: RecordTrackPlayCommand): Promise<void> {
    const track = await this.trackRepo.findById(dto.trackId);
    if (!track) throw new NotFoundException("Track not found");

    track.updateViews();
    await this.trackRepo.save(track);
  }
}
