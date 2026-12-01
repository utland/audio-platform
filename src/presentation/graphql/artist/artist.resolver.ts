import { CreateArtistProfileCommand } from "../../../application/artist/commands/create-artist-profile/create-artist-profile.command.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlCreateArtistProfileArgs } from "./dtos/graphql-create-artist-profile.args.js";

export const artistResolver: ModuleResolvers = {
  Query: {},
  Mutation: {
    createArtistProfile: async (_parent, args: GraphqlCreateArtistProfileArgs, context) => {
      await context.fastify.commandBus.execute(
        new CreateArtistProfileCommand("", args.stageName, args.bio ?? "")
      );

      return {
        id: "",
        stageName: args.stageName,
        bio: args.bio ?? "",
        verified: false
      };
    }
  }
};
