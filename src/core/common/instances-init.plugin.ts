import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { CommandBus } from "../../application/common/cqs-buses/command-bus.js";
import { QueryBus } from "../../application/common/cqs-buses/query-bus.js";
import type { ITokenService } from "../../application/user/ports/token.service.i.js";
import { InMemoryAlbumRepository } from "../../infrastructure/in-memory/album/album.inmemory-repository.js";
import { InMemoryArtistRepository } from "../../infrastructure/in-memory/artist/artist.inmemory-repository.js";
import { InMemoryPlaylistRepository } from "../../infrastructure/in-memory/playlist/playlist.inmemory-repository.js";
import { InMemoryTrackRepository } from "../../infrastructure/in-memory/track/track.inmemory-repository.js";
import { InMemoryUserRepository } from "../../infrastructure/in-memory/user/user.inmemory-repository.js";
import { JwtService } from "../../infrastructure/external-services/jwt.service.js";

declare module "fastify" {
  interface FastifyInstance {
    commandBus: CommandBus;
    queryBus: QueryBus;
    repositories: {
      getArtistRepo: () => InMemoryArtistRepository;
      getAlbumRepo: () => InMemoryAlbumRepository;
      getPlaylistRepo: () => InMemoryPlaylistRepository;
      getTrackRepo: () => InMemoryTrackRepository;
      getUserRepo: () => InMemoryUserRepository;
    };
    jwtService: JwtService;
  }
}

const InstancesInitPlugin = async (fastify: FastifyInstance) => {
  const commandBus = new CommandBus();
  const queryBus = new QueryBus();

  const mikroOrmAlbumRepo = new InMemoryAlbumRepository();
  const mikroOrmArtistRepo = new InMemoryArtistRepository();
  const mikroOrmPlaylistRepo = new InMemoryPlaylistRepository();
  const mikroOrmTrackRepo = new InMemoryTrackRepository();
  const mikroOrmUserRepo = new InMemoryUserRepository();

  const jwtService = new JwtService();

  fastify.decorate("repositories", {
    getArtistRepo() {
      return mikroOrmArtistRepo;
    },
    getAlbumRepo() {
      return mikroOrmAlbumRepo;
    },
    getPlaylistRepo() {
      return mikroOrmPlaylistRepo;
    },
    getTrackRepo() {
      return mikroOrmTrackRepo;
    },
    getUserRepo() {
      return mikroOrmUserRepo;
    }
  });

  fastify.decorate("commandBus", commandBus);
  fastify.decorate("queryBus", queryBus);
  fastify.decorate("jwtService", jwtService);
};

export default fp(InstancesInitPlugin);
