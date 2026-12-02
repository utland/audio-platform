import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { AlbumFactory } from "../../domain/album/album.factory.js";
import { CreateAlbumCommand } from "../../application/album/commands/create-album/create-album.command.js";
import { CreateAlbumHandler } from "../../application/album/commands/create-album/create-album.handler.js";
import { GetAlbumWithTracksQuery } from "../../application/album/queries/get-album-with-tracks/get-album-with-tracks.query.js";
import { GetAlbumWithTracksHandler } from "../../application/album/queries/get-album-with-tracks/get-album-with-tracks.handler.js";

const albumModulePlugin = async (fastify: FastifyInstance) => {
  const albumRepo = fastify.repositories.getAlbumRepo();
  const artistRepo = fastify.repositories.getArtistRepo();
  const albumFactory = new AlbumFactory(artistRepo);
  const albumReadRepo = fastify.readRepos.getAlbumReadRepo();

  fastify.commandBus.register(CreateAlbumCommand, new CreateAlbumHandler(albumRepo, albumFactory));
  fastify.queryBus.register(GetAlbumWithTracksQuery, new GetAlbumWithTracksHandler(albumReadRepo));
};

export default fp(albumModulePlugin);
