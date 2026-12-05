import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { ArtistFactory } from "../../domain/artist/artist.factory.js";
import { RegisterArtistCommand } from "../../application/artist/commands/register-artist/register-artist.command.js";
import { RegisterArtistHandler } from "../../application/artist/commands/register-artist/register-artist.handler.js";
import { GetArtistInfoHandler } from "../../application/artist/queries/get-artist-info/get-artist-info.handler.js";
import { GetArtistInfoQuery } from "../../application/artist/queries/get-artist-info/get-artist-info.query.js";

const artistModulePlugin = async (fastify: FastifyInstance) => {
  const userRepo = fastify.repositories.getUserRepo();
  const artistRepo = fastify.repositories.getArtistRepo();
  const mikroormUOW = fastify.unitOfWork;

  const artistFactory = new ArtistFactory(userRepo);

  fastify.commandBus.register(
    RegisterArtistCommand,
    new RegisterArtistHandler(userRepo, artistRepo, mikroormUOW, artistFactory)
  );

  fastify.queryBus.register(GetArtistInfoQuery, new GetArtistInfoHandler(artistRepo));
};

export default fp(artistModulePlugin);
