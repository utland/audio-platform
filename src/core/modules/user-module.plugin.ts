import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { RegisterUserHandler } from "../../application/user/commands/register-user/register-user.handler.js";
import { RegisterUserCommand } from "../../application/user/commands/register-user/register-user.command.js";
import { GetUserProfileQuery } from "../../application/user/queries/get-user-profile/get-user-profile.query.js";
import { GetUserProfileHandler } from "../../application/user/queries/get-user-profile/get-user-profile.handler.js";

const userModulePlugin = async (fastify: FastifyInstance) => {
  fastify.commandBus.register(
    RegisterUserCommand,
    new RegisterUserHandler(fastify.repositories.getUserRepo())
  );

  fastify.queryBus.register(
    GetUserProfileQuery,
    new GetUserProfileHandler(fastify.repositories.getUserReadRepo())
  );
};

export default fp(userModulePlugin);
