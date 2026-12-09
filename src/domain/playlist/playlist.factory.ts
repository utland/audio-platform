import { NotFoundException } from "../common/domain-errors/not-found.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import type { IUserRepository } from "../user/ports/user.repository.i";
import { Playlist } from "./entity/playlist.entity";

type PlaylistFactoryArgs = {
  name: string;
  ownerId: string;
  imgUrl: string | undefined;
  isPublic: boolean | undefined;
};

export class PlaylistFactory implements DomainFactory<Playlist> {
  constructor(private readonly userRepository: IUserRepository) {}

  public async create(args: PlaylistFactoryArgs): Promise<Playlist> {
    const { name, ownerId, imgUrl, isPublic } = args;

    const owner = await this.userRepository.findById(ownerId);
    if (!owner) throw new NotFoundException("User not found");

    return new Playlist(name, ownerId, isPublic, imgUrl);
  }
}
