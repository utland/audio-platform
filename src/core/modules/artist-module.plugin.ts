import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { ArtistFactory } from "../../domain/artist/artist.factory.js";
import { CreateArtistProfileCommand } from "../../application/artist/commands/create-artist-profile/create-artist-profile.command.js";
import { CreateArtistProfileHandler } from "../../application/artist/commands/create-artist-profile/create-artist-profile.handler.js";

const artistModulePlugin = async (fastify: FastifyInstance) => {
  const artistRepo = fastify.repositories.getArtistRepo();
  const userRepo = fastify.repositories.getUserRepo();
  const artistFactory = new ArtistFactory(userRepo);

  fastify.commandBus.register(
    CreateArtistProfileCommand,
    new CreateArtistProfileHandler(artistRepo, artistFactory)
  );
};

export default fp(artistModulePlugin);
