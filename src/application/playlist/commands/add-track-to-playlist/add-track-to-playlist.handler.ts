import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { IPlaylistRepository } from "../../../../domain/playlist/playlist.repository.i.js";
import type { ITrackRepository } from "../../../../domain/track/track.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { AddTrackToPlaylistCommand } from "./add-track-to-playlist.command.js";

export class AddTrackToPlaylistHandler implements Command {
  constructor(
    private readonly playlistRepo: IPlaylistRepository,
    private readonly trackRepo: ITrackRepository
  ) {}

  public async handle(dto: AddTrackToPlaylistCommand): Promise<void> {
    const playlist = await this.playlistRepo.findById(dto.playlistId);
    if (!playlist) throw new NotFoundException("Playlist not found");

    const track = await this.trackRepo.findById(dto.trackId);
    if (!track) throw new NotFoundException("Track not found");

    playlist.addTrack(track.id);
    await this.playlistRepo.save(playlist);
  }
}
