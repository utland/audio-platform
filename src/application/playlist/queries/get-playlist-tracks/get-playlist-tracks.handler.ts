import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { Query } from "../../../common/interfaces/query.i";
import type { GetPlaylistTracksQuery } from "./get-playlist-tracks.query";
import type { GetPlaylistTracksDtoRes } from "./get-playlist-tracks.dto-res";
import type { IPlaylistReadRepository } from "../../ports/playlist.read-repository.i";

export class GetPlaylistTracksHandler implements Query {
  constructor(private readonly playlistReadRepo: IPlaylistReadRepository) {}

  public async handle({ playlistId }: GetPlaylistTracksQuery): Promise<GetPlaylistTracksDtoRes> {
    const playlistInfo = await this.playlistReadRepo.getPlaylistTracks(playlistId);
    if (!playlistInfo) throw new NotFoundException("Playlist not found");

    return playlistInfo;
  }
}
