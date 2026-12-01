import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { IPlaylistRepository } from "../../../../domain/playlist/playlist.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { RemoveTrackFromPlaylistCommand } from "./remove-track-from-playlist.command.js";

export class RemoveTrackFromPlaylistHandler implements Command {
  constructor(private readonly playlistRepo: IPlaylistRepository) {}

  public async handle(dto: RemoveTrackFromPlaylistCommand): Promise<void> {
    const playlist = await this.playlistRepo.findById(dto.playlistId);
    if (!playlist) throw new NotFoundException("Playlist not found");

    playlist.removeTrack(dto.trackId);
    await this.playlistRepo.save(playlist);
  }
}
