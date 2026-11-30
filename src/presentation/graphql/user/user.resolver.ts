import { RegisterUserCommand } from "../../../application/user/commands/register-user/register-user.command.js";
import type { GetUserProfileDtoRes } from "../../../application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import { GetUserProfileQuery } from "../../../application/user/queries/get-user-profile/get-user-profile.query.js";
import type { ModuleResolvers } from "../common/moduler.resolver.i.js";
import type { GraphqlRegisterArgs } from "./dtos/graphql-register.args.js";

export const userResolver: ModuleResolvers = {
    Query: {
        getUserProfile: async (_parent, args, context) => {
            return await context.fastify.queryBus.execute<GetUserProfileDtoRes>(
                new GetUserProfileQuery(context.user.id)
            )
        }
    },
    Mutation: {
        registerUser: async (_parent, args: GraphqlRegisterArgs, context) => {
            const { login, password, email } = args;

            await context.fastify.commandBus.execute(
                new RegisterUserCommand(email, login, password)
            );

            return { message: "User is successfully registered" }
        },
    }
}