import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { CommandBus } from "../../application/common/cqs-buses/command-bus.js";
import { QueryBus } from "../../application/common/cqs-buses/query-bus.js";
import { RegisterUserHandler } from "../../application/user/commands/register-user/register-user.handler.js";
import { RegisterUserCommand } from "../../application/user/commands/register-user/register-user.command.js";
import { LoginUserHandler } from "../../application/user/queries/login-user/login-user.handler.js";
import { LoginUserQuery } from "../../application/user/queries/login-user/login-user.query.js";
import { GetUserProfileHandler } from "../../application/user/queries/get-user-profile/get-user-profile.handler.js";
import { GetUserProfileQuery } from "../../application/user/queries/get-user-profile/get-user-profile.query.js";
import { GetUserSubscriptionsHandler } from "../../application/user/queries/get-user-subscriptions/get-user-subscriptions.handler.js";
import { GetUserSubscriptionsQuery } from "../../application/user/queries/get-user-subscriptions/get-user-subscriptions.query.js";
import { SubscribeToArtistHandler } from "../../application/user/commands/subscribe-to-artist/subscribe-to-artist.handler.js";
import { SubscribeToArtistCommand } from "../../application/user/commands/subscribe-to-artist/subscribe-to-artist.command.js";
import { UnsubscribeFromArtistHandler } from "../../application/user/commands/unsubscribe-from-artist/unsubscribe-from-artist.handler.js";
import { UnsubscribeFromArtistCommand } from "../../application/user/commands/unsubscribe-from-artist/unsubscribe-from-artist.command.js";
import { UpdateUserRoleHandler } from "../../application/user/commands/update-user-role/update-user-role.handler.js";
import { UpdateUserRoleCommand } from "../../application/user/commands/update-user-role/update-user-role.command.js";
import { UserFactory } from "../../domain/user/user.factory.js";
import type { IPasswordService } from "../../application/user/ports/password-hashing.service.i.js";
import type { IUserReadRepository } from "../../application/user/ports/user.read-repository.i.js";
import { InMemoryUserReadRepository } from "../../infrastructure/user/user.inmemory-read-repository.js";

const passwordService: IPasswordService = {
  async hash(password: string): Promise<string> {
    return password;
  },
  async compare(password: string, hashed: string): Promise<boolean> {
    return password === hashed;
  }
};

const userModulePlugin = async (fastify: FastifyInstance) => {
  const commandBus = fastify.commandBus as CommandBus;
  const queryBus = fastify.queryBus as QueryBus;
  const userRepo = fastify.repositories.getUserRepo();
  const userReadRepo = new InMemoryUserReadRepository() as unknown as IUserReadRepository;
  const userFactory = new UserFactory();

  commandBus.register(
    RegisterUserCommand,
    new RegisterUserHandler(userRepo, passwordService, userFactory)
  );
  queryBus.register(
    LoginUserQuery,
    new LoginUserHandler(userRepo, passwordService, fastify.jwtService)
  );
  queryBus.register(GetUserProfileQuery, new GetUserProfileHandler(userReadRepo));
  queryBus.register(GetUserSubscriptionsQuery, new GetUserSubscriptionsHandler(userReadRepo));

  commandBus.register(SubscribeToArtistCommand, new SubscribeToArtistHandler(userRepo));
  commandBus.register(UnsubscribeFromArtistCommand, new UnsubscribeFromArtistHandler(userRepo));
  commandBus.register(UpdateUserRoleCommand, new UpdateUserRoleHandler(userRepo));
};

export default fp(userModulePlugin);
