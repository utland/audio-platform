import { PublishTrackCommand } from "../../../application/track/commands/publish-track/publish-track.command.js";
import { RecordTrackPlayCommand } from "../../../application/track/commands/record-track-play/record-track-play.command.js";
import { ListenTrackAudioQuery } from "../../../application/track/queries/listen-track-audio/listen-track-audio.query.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlGetTrackByIdArgs } from "./dtos/graphql-get-track-by-id.args.js";
import type { GraphqlListTracksArgs } from "./dtos/graphql-list-tracks.args.js";
import type { GraphqlPublishTrackArgs } from "./dtos/graphql-publish-track.args.js";
import type { GraphqlRecordTrackPlayArgs } from "./dtos/graphql-record-track-play.args.js";

export const trackResolver: ModuleResolvers = {
  Query: {
    getTrackById: async (_parent, args: GraphqlGetTrackByIdArgs, context) => {
      return await context.fastify.queryBus.execute(new ListenTrackAudioQuery(args.id));
    },
    listTracks: async (_parent, _args: GraphqlListTracksArgs) => {
      return [];
    }
  },
  Mutation: {
    publishTrack: async (_parent, args: GraphqlPublishTrackArgs, context) => {
      await context.fastify.commandBus.execute(
        new PublishTrackCommand(args.title, args.durationSec, args.audioUrl, "", args.albumId ?? "")
      );

      return {
        id: "",
        title: args.title,
        durationSec: args.durationSec,
        audioUrl: args.audioUrl,
        playsCount: 0
      };
    },
    recordTrackPlay: async (_parent, args: GraphqlRecordTrackPlayArgs, context) => {
      await context.fastify.commandBus.execute(new RecordTrackPlayCommand(args.trackId));

      return {
        id: args.trackId,
        title: "",
        durationSec: 0,
        audioUrl: "",
        playsCount: 1
      };
    }
  }
};
