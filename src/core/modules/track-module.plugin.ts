import {
  createModule,
  ListenTrackAudioQuery,
  PublishTrackCommand,
  RecordTrackPlayCommand
} from "@audio-platform/track";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const trackModulePlugin = async (fastify: FastifyInstance) => {
  const albumRepo = fastify.repositories.getAlbumRepo();
  const trackRepo = fastify.repositories.getTrackRepo();
  const trackReadRepo = fastify.readRepos.getTrackReadRepo();

  const { publishHandler, recordPlayHandler, listenAudioHandler } = createModule({
    albumRepo,
    trackReadRepo,
    trackRepo
  });

  fastify.commandBus.register(PublishTrackCommand, publishHandler);
  fastify.commandBus.register(RecordTrackPlayCommand, recordPlayHandler);

  fastify.queryBus.register(ListenTrackAudioQuery, listenAudioHandler);
};

export default fp(trackModulePlugin);
