import { RegisterArtistCommand } from "../../../application/artist/commands/register-artist/register-artist.command.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import type { GraphqlCreateArtistProfileArgs } from "./dtos/graphql-create-artist-profile.args.js";

export const artistResolver: ModuleResolvers = {
  Query: {},
  Mutation: {
    registerArtist: async (_parent, args: GraphqlCreateArtistProfileArgs, context) => {
      const id = await context.fastify.commandBus.execute(
        new RegisterArtistCommand(
          args.login,
          args.email,
          args.pass,
          args.stageName,
          args.bio ? args.bio : "",
          args.photoUrl ? args.photoUrl : ""
        )
      );

      return { message: "Artist profile is successfully created", id };
    }
  }
};
