import { CreateAlbumCommand } from "../../../application/album/commands/create-album/create-album.command.js";
import { GetAlbumWithTracksQuery } from "../../../application/album/queries/get-album-with-tracks/get-album-with-tracks.query.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlCreateAlbumArgs } from "./dtos/graphql-create-album.args.js";
import type { GraphqlGetAlbumWithTracksArgs } from "./dtos/graphql-get-album-with-tracks.args.js";

export const albumResolver: ModuleResolvers = {
  Query: {
    getAlbumWithTracks: async (_parent, args: GraphqlGetAlbumWithTracksArgs, context) => {
      return await context.fastify.queryBus.execute(new GetAlbumWithTracksQuery(args.id));
    }
  },
  Mutation: {
    createAlbum: async (_parent, args: GraphqlCreateAlbumArgs, context) => {
      await context.fastify.commandBus.execute(
        new CreateAlbumCommand(args.title, args.releaseYear, "", args.coverUrl ?? "")
      );

      return {
        id: "",
        title: args.title,
        releaseYear: args.releaseYear,
        coverUrl: args.coverUrl,
        tracks: []
      };
    }
  }
};
