import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { ArtistFactory } from "../../domain/artist/artist.factory.js";
import { RegisterArtistCommand } from "../../application/artist/commands/register-artist/register-artist.command.js";
import { RegisterArtistHandler } from "../../application/artist/commands/register-artist/register-artist.handler.js";

const artistModulePlugin = async (fastify: FastifyInstance) => {
  const userRepo = fastify.repositories.getUserRepo();
  const artistRepo = fastify.repositories.getArtistRepo();
  const mikroormUOW = fastify.unitOfWork;

  const userFactory = fastify.commonFactories.getUserFactory();
  const artistFactory = new ArtistFactory(userRepo);

  fastify.commandBus.register(
    RegisterArtistCommand,
    new RegisterArtistHandler(userRepo, artistRepo, mikroormUOW, artistFactory, userFactory)
  );
};

export default fp(artistModulePlugin);
