import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { Query } from "../../../common/interfaces/query.i.js";
import type { GetAlbumWithTracksQuery } from "./get-album-with-tracks.query.js";
import type { IAlbumReadRepository } from "../../ports/album.read-repository.i.js";
import type { GetAlbumTracksDtoRes } from "./get-album-with-tracks.dto-res.js";

export class GetAlbumWithTracksHandler implements Query {
  constructor(private readonly albumReadRepo: IAlbumReadRepository) {}

  public async handle(dto: GetAlbumWithTracksQuery): Promise<GetAlbumTracksDtoRes> {
    const album = await this.albumReadRepo.getAlbumWithTracks(dto.albumId);
    if (!album) throw new NotFoundException("Album is not found");

    return album;
  }
}
