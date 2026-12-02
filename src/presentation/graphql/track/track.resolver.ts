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
      const id = await context.fastify.commandBus.execute(
        new PublishTrackCommand(args.title, args.durationSec, args.audioUrl, "", args.albumId ?? "")
      );

      return { message: "Track is successfully published", id };
    },
    recordTrackPlay: async (_parent, args: GraphqlRecordTrackPlayArgs, context) => {
      await context.fastify.commandBus.execute(new RecordTrackPlayCommand(args.trackId));

      return { message: "Track play is successfully recorded" };
    }
  }
};
