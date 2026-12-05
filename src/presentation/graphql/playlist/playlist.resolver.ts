import { AddTrackToPlaylistCommand } from "../../../application/playlist/commands/add-track-to-playlist/add-track-to-playlist.command.js";
import { CreatePlaylistCommand } from "../../../application/playlist/commands/create-playlist/create-playlist.command.js";
import { RemoveTrackFromPlaylistCommand } from "../../../application/playlist/commands/remove-track-from-playlist/remove-track-from-playlist.command.js";
import { GetPlaylistTracksQuery } from "../../../application/playlist/queries/get-playlist-tracks/get-playlist-tracks.query.js";
import type { GraphQLPreExecutionContext } from "../../../core/common/plugins/graphql.plugin.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlAddTrackToPlaylistArgs } from "./dtos/graphql-add-track-to-playlist.args.js";
import type { GraphqlCreatePlaylistArgs } from "./dtos/graphql-create-playlist.args.js";
import type { GraphqlGetPlaylistWithTracksArgs } from "./dtos/graphql-get-playlist-with-tracks.args.js";
import type { GraphqlRemoveTrackFromPlaylistArgs } from "./dtos/graphql-remove-track-from-playlist.args.js";

export const playlistResolver: ModuleResolvers = {
  Query: {
    getPlaylistWithTracks: async (_parent, args: GraphqlGetPlaylistWithTracksArgs, context) => {
      return await context.fastify.queryBus.execute(new GetPlaylistTracksQuery(args.id));
    }
  },
  Mutation: {
    createPlaylist: async (
      _parent,
      args: GraphqlCreatePlaylistArgs,
      context: GraphQLPreExecutionContext
    ) => {
      const userId = context.user!.id;
      const id = await context.fastify.commandBus.execute(
        new CreatePlaylistCommand(args.title, userId, args.isPublic ?? true, args.imgUrl ?? "")
      );

      return { message: "Playlist is successfully created", id: "wrong-id" };
    },
    addTrackToPlaylist: async (
      _parent,
      args: GraphqlAddTrackToPlaylistArgs,
      context: GraphQLPreExecutionContext
    ) => {
      const userId = context.user!.id;
      await context.fastify.commandBus.execute(
        new AddTrackToPlaylistCommand(args.playlistId, args.trackId, userId)
      );

      return { message: "Track is successfully added to playlist" };
    },
    removeTrackFromPlaylist: async (
      _parent,
      args: GraphqlRemoveTrackFromPlaylistArgs,
      context: GraphQLPreExecutionContext
    ) => {
      const userId = context.user!.id;
      await context.fastify.commandBus.execute(
        new RemoveTrackFromPlaylistCommand(args.playlistId, args.trackId, userId)
      );

      return { message: "Track is successfully removed from playlist" };
    }
  }
};
