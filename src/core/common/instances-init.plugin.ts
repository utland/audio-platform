import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { CommandBus } from "../../application/common/cqs-buses/command-bus.js";
import { QueryBus } from "../../application/common/cqs-buses/query-bus.js";
import { InMemoryArtistRepository } from "../../infrastructure/artist/artist.inmemory-repository.js";
import { InMemoryAlbumRepository } from "../../infrastructure/album/album.inmemory-repository.js";
import { InMemoryPlaylistRepository } from "../../infrastructure/playlist/playlist.inmemory-repository.js";
import { InMemoryTrackRepository } from "../../infrastructure/track/track.inmemory-repository.js";
import { InMemoryUserRepository } from "../../infrastructure/user/user.inmemory-repository.js";
import { InMemoryUserReadRepository } from "../../infrastructure/user/user.inmemory-read-repository.js";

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
      getUserReadRepo: () => InMemoryUserReadRepository;
    };
  }
}

const InstancesInitPlugin = async (fastify: FastifyInstance) => {
  const commandBus = new CommandBus();
  const queryBus = new QueryBus();

  const mikroOrmAlbumRepo = new InMemoryAlbumRepository();
  const mikroOrmArtistRepo = new InMemoryArtistRepository();
  const mikroOrmPlaylistRepo = new InMemoryPlaylistRepository();
  const mikroOrmTrackRepo = new InMemoryTrackRepository();
  const mikroOrmUserReadRepo = new InMemoryUserReadRepository();
  const mikroOrmUserRepo = new InMemoryUserRepository();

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
    },
    getUserReadRepo() {
      return mikroOrmUserReadRepo;
    }
  });

  fastify.decorate("commandBus", commandBus);
  fastify.decorate("queryBus", queryBus);
};

export default fp(InstancesInitPlugin);
