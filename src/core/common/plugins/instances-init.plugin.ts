import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { CommandBus } from "../../../application/common/cqs-buses/command-bus.js";
import { QueryBus } from "../../../application/common/cqs-buses/query-bus.js";
import { JwtService } from "../../../infrastructure/external-services/jwt.service.js";
import { MikroOrmUnitOfWork } from "../../../infrastructure/persistence/common/microorm-unit-of-work.js";
import { MicroOrmArtistRepository } from "../../../infrastructure/persistence/artist/repositories/artist.microorm-repository.js";
import { MicroOrmAlbumRepository } from "../../../infrastructure/persistence/album/repositories/album.microorm-repository.js";
import { MicroOrmPlaylistRepository } from "../../../infrastructure/persistence/playlist/repositories/playlist.microorm-repository.js";
import { MicroOrmTrackRepository } from "../../../infrastructure/persistence/track/repositories/track.microorm-repository.js";
import { MicroOrmUserRepository } from "../../../infrastructure/persistence/user/repositories/user.microorm-repository.js";
import { MicroOrmUserReadRepository } from "../../../infrastructure/persistence/user/repositories/user.microorm-read-repository.js";
import { MicroOrmTrackReadRepository } from "../../../infrastructure/persistence/track/repositories/track.microorm-read-repository.js";
import { MicroOrmPlaylistReadRepository } from "../../../infrastructure/persistence/playlist/repositories/playlist.microorm-read-repository.js";
import { MicroOrmAlbumReadRepository } from "../../../infrastructure/persistence/album/repositories/album.microorm-read-repository.js";
import { UserFactory } from "../../../domain/user/user.factory.js";

declare module "fastify" {
  interface FastifyInstance {
    commandBus: CommandBus;
    queryBus: QueryBus;
    repositories: {
      getArtistRepo: () => MicroOrmArtistRepository;
      getAlbumRepo: () => MicroOrmAlbumRepository;
      getPlaylistRepo: () => MicroOrmPlaylistRepository;
      getTrackRepo: () => MicroOrmTrackRepository;
      getUserRepo: () => MicroOrmUserRepository;
    };
    readRepos: {
      getUserReadRepo: () => MicroOrmUserReadRepository;
      getTrackReadRepo: () => MicroOrmTrackReadRepository;
      getPlaylistReadRepo: () => MicroOrmPlaylistReadRepository;
      getAlbumReadRepo: () => MicroOrmAlbumReadRepository;
    };
    commonFactories: {
      getUserFactory: () => UserFactory;
    };
    jwtService: JwtService;
    unitOfWork: MikroOrmUnitOfWork;
  }
}

const InstancesInitPlugin = async (fastify: FastifyInstance) => {
  const commandBus = new CommandBus();
  const queryBus = new QueryBus();

  const mikroOrmAlbumRepo = new MicroOrmAlbumRepository(fastify.orm.em);
  const mikroOrmArtistRepo = new MicroOrmArtistRepository(fastify.orm.em);
  const mikroOrmPlaylistRepo = new MicroOrmPlaylistRepository(fastify.orm.em);
  const mikroOrmTrackRepo = new MicroOrmTrackRepository(fastify.orm.em);
  const mikroOrmUserRepo = new MicroOrmUserRepository(fastify.orm.em);

  const mikroOrmUserReadRepo = new MicroOrmUserReadRepository(fastify.orm.em);
  const mikroOrmTrackReadRepo = new MicroOrmTrackReadRepository(fastify.orm.em);
  const mikroOrmPlaylistReadRepo = new MicroOrmPlaylistReadRepository(fastify.orm.em);
  const mikroOrmAlbumReadRepo = new MicroOrmAlbumReadRepository(fastify.orm.em);

  const userFactory = new UserFactory();

  const jwtService = new JwtService();
  const unitOfWork = new MikroOrmUnitOfWork(fastify.orm);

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

  fastify.decorate("readRepos", {
    getUserReadRepo() {
      return mikroOrmUserReadRepo;
    },
    getTrackReadRepo() {
      return mikroOrmTrackReadRepo;
    },
    getPlaylistReadRepo() {
      return mikroOrmPlaylistReadRepo;
    },
    getAlbumReadRepo() {
      return mikroOrmAlbumReadRepo;
    }
  });

  fastify.decorate("commonFactories", {
    getUserFactory() {
      return userFactory;
    }
  });

  fastify.decorate("commandBus", commandBus);
  fastify.decorate("queryBus", queryBus);
  fastify.decorate("jwtService", jwtService);
  fastify.decorate("unitOfWork", unitOfWork);
};

export default fp(InstancesInitPlugin);
