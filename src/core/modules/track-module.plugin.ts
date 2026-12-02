import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { TrackFactory } from "../../domain/track/track.factory.js";
import { PublishTrackCommand } from "../../application/track/commands/publish-track/publish-track.command.js";
import { PublishTrackHandler } from "../../application/track/commands/publish-track/publish-track.handler.js";
import { RecordTrackPlayCommand } from "../../application/track/commands/record-track-play/record-track-play.command.js";
import { RecordTrackPlayHandler } from "../../application/track/commands/record-track-play/record-track-play.handler.js";
import { ListenTrackAudioQuery } from "../../application/track/queries/listen-track-audio/listen-track-audio.query.js";
import { ListenTrackAudioHandler } from "../../application/track/queries/listen-track-audio/listen-track-audio.handler.js";

const trackModulePlugin = async (fastify: FastifyInstance) => {
  const trackRepo = fastify.repositories.getTrackRepo();
  const readRepo = fastify.readRepos.getTrackReadRepo();

  const albumRepo = fastify.repositories.getAlbumRepo();
  const artistRepo = fastify.repositories.getArtistRepo();
  const trackFactory = new TrackFactory(albumRepo, artistRepo);

  fastify.commandBus.register(
    PublishTrackCommand,
    new PublishTrackHandler(trackRepo, trackFactory)
  );
  fastify.commandBus.register(RecordTrackPlayCommand, new RecordTrackPlayHandler(trackRepo));

  fastify.queryBus.register(ListenTrackAudioQuery, new ListenTrackAudioHandler(readRepo));
};

export default fp(trackModulePlugin);
