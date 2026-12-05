import { RegisterArtistCommand } from "../../../application/artist/commands/register-artist/register-artist.command.js";
import { GetArtistInfoQuery } from "../../../application/artist/queries/get-artist-info/get-artist-info.query.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlCreateArtistProfileArgs } from "./dtos/graphql-create-artist-profile.args.js";
import type { GraphqlGetArtistInfoArgs } from "./dtos/graphql-get-artist-info.args.js";

export const artistResolver: ModuleResolvers = {
  Query: {
    getArtistInfo: async (_parent, args: GraphqlGetArtistInfoArgs, context) => {
      const artistInfo = await context.fastify.queryBus.execute(
        new GetArtistInfoQuery(args.artistId)
      );

      return artistInfo;
    }
  },
  Mutation: {
    registerArtist: async (_parent, args: GraphqlCreateArtistProfileArgs, context) => {
      const id = await context.fastify.commandBus.execute(
        new RegisterArtistCommand(
          args.login,
          args.stageName,
          args.bio ? args.bio : "",
          args.photoUrl ? args.photoUrl : ""
        )
      );

      return { message: "Artist profile is successfully created", id };
    }
  }
};
