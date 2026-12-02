import { RegisterUserCommand } from "../../../application/user/commands/register-user/register-user.command.js";
import type { GetUserProfileDtoRes } from "../../../application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import { GetUserProfileQuery } from "../../../application/user/queries/get-user-profile/get-user-profile.query.js";
import { LoginUserQuery } from "../../../application/user/queries/login-user/login-user.query.js";
import type { GraphQLPreExecutionContext } from "../../../core/common/plugins/graphql.plugin.js";
import type { ModuleResolvers } from "../common/module-resolvers.i.js";
import { GraphqlLoginArgs } from "./dtos/graphql-login.args.js";
import type { GraphqlRegisterArgs } from "./dtos/graphql-register.args.js";

export const userResolver: ModuleResolvers = {
  Query: {
    getUserProfile: async (_parent, args, context: GraphQLPreExecutionContext) => {
      const id = context.user!.id;

      return await context.fastify.queryBus.execute<GetUserProfileDtoRes>(
        new GetUserProfileQuery(id)
      );
    },
    loginUser: async (__parent, args: GraphqlLoginArgs, context: GraphQLPreExecutionContext) => {
      const { login, password } = args;

      return await context.fastify.queryBus.execute(new LoginUserQuery(login, password));
    }
  },
  Mutation: {
    registerUser: async (_parent, args: GraphqlRegisterArgs, context) => {
      const { login, password, email } = args;

      const id = await context.fastify.commandBus.execute(
        new RegisterUserCommand(email, login, password)
      );

      return { message: "User is successfully registered", id };
    }
  }
};
