import type { IArtistRepository } from "../../../../domain/artist/artist.repository.i.js";
import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { Query } from "../../../common/interfaces/query.i.js";
import type { GetArtistInfoDtoRes } from "./get-artist-info.dto-res.js";
import type { GetArtistInfoQuery } from "./get-artist-info.query.js";

export class GetArtistInfoHandler implements Query {
  constructor(private readonly artistRepo: IArtistRepository) {}

  public async handle(dto: GetArtistInfoQuery): Promise<GetArtistInfoDtoRes> {
    const artist = await this.artistRepo.findById(dto.artistId);
    if (!artist) throw new NotFoundException("artist not found");

    return { name: artist.name, bio: artist.bio };
  }
}
