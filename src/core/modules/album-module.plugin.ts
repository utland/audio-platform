import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { AlbumFactory } from "../../domain/album/album.factory.js";
import { CreateAlbumCommand } from "../../application/album/commands/create-album/create-album.command.js";
import { CreateAlbumHandler } from "../../application/album/commands/create-album/create-album.handler.js";

const albumModulePlugin = async (fastify: FastifyInstance) => {
  const albumRepo = fastify.repositories.getAlbumRepo();
  const artistRepo = fastify.repositories.getArtistRepo();
  const albumFactory = new AlbumFactory(artistRepo);

  fastify.commandBus.register(CreateAlbumCommand, new CreateAlbumHandler(albumRepo, albumFactory));
};

export default fp(albumModulePlugin);
