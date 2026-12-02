import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { PlaylistFactory } from "../../domain/playlist/playlist.factory.js";
import { CreatePlaylistCommand } from "../../application/playlist/commands/create-playlist/create-playlist.command.js";
import { CreatePlaylistHandler } from "../../application/playlist/commands/create-playlist/create-playlist.handler.js";
import { AddTrackToPlaylistCommand } from "../../application/playlist/commands/add-track-to-playlist/add-track-to-playlist.command.js";
import { AddTrackToPlaylistHandler } from "../../application/playlist/commands/add-track-to-playlist/add-track-to-playlist.handler.js";
import { RemoveTrackFromPlaylistCommand } from "../../application/playlist/commands/remove-track-from-playlist/remove-track-from-playlist.command.js";
import { RemoveTrackFromPlaylistHandler } from "../../application/playlist/commands/remove-track-from-playlist/remove-track-from-playlist.handler.js";
import { GetPlaylistTracksQuery } from "../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.query.js";
import { GetPlaylistTracksHandler } from "../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.handler.js";

const playlistModulePlugin = async (fastify: FastifyInstance) => {
  const playlistRepo = fastify.repositories.getPlaylistRepo();
  const trackRepo = fastify.repositories.getTrackRepo();
  const userRepo = fastify.repositories.getUserRepo();
  const readRepo = fastify.readRepos.getPlaylistReadRepo();
  const playlistFactory = new PlaylistFactory(userRepo);

  fastify.commandBus.register(
    CreatePlaylistCommand,
    new CreatePlaylistHandler(playlistRepo, playlistFactory)
  );
  fastify.commandBus.register(
    AddTrackToPlaylistCommand,
    new AddTrackToPlaylistHandler(playlistRepo, trackRepo)
  );
  fastify.commandBus.register(
    RemoveTrackFromPlaylistCommand,
    new RemoveTrackFromPlaylistHandler(playlistRepo)
  );

  fastify.queryBus.register(GetPlaylistTracksQuery, new GetPlaylistTracksHandler(readRepo));
};

export default fp(playlistModulePlugin);
