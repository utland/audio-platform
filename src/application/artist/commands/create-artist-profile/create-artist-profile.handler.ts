import type { ArtistFactory } from "../../../../domain/artist/artist.factory.js";
import type { IArtistRepository } from "../../../../domain/artist/artist.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { CreateArtistProfileCommand } from "./create-artist-profile.command.js";

export class CreateArtistProfileHandler implements Command {
  constructor(
    private readonly artistRepo: IArtistRepository,
    private readonly artistFactory: ArtistFactory
  ) {}

  public async handle(dto: CreateArtistProfileCommand): Promise<string> {
    const artist = await this.artistFactory.create({
      userId: dto.userId,
      name: dto.stageName,
      bio: dto.bio,
      photoUrl: dto.photoUrl
    });

    await this.artistRepo.save(artist);

    return artist.id;
  }
}
