import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { UserRole } from "../../src/domain/user/entities/user.entity.js";
import { buildTestApp, clearDatabase, testConfig } from "../config/configureTest.js";
import { CommandBus } from "../../src/application/common/cqs-buses/command-bus.js";
import { RegisterUserCommand } from "../../src/application/user/commands/register-user/register-user.command.js";
import { GetUserProfileDtoRes } from "../../src/application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import { GetUserProfileQuery } from "../../src/application/user/queries/get-user-profile/get-user-profile.query.js";
import { LoginUserDtoRes } from "../../src/application/user/queries/login-user/login-user.dto-res.js";
import { LoginUserQuery } from "../../src/application/user/queries/login-user/login-user.query.js";
import { QueryBus } from "../../src/application/common/cqs-buses/query-bus.js";
import { ConflictException } from "../../src/domain/common/domain-errors/conflict.exception.js";
import { BadRequestException } from "../../src/domain/common/domain-errors/bad-request.exception.js";
import { NotFoundException } from "../../src/domain/common/domain-errors/not-found.exception.js";
import { requestContextStorage } from "../../src/core/config/request-context.js";

describe("Integration: User Persistence", () => {
  let app: FastifyInstance;
  let queryBus: QueryBus;
  let commandBus: CommandBus;

  beforeAll(async () => {
    app = await buildTestApp();
    queryBus = app.queryBus;
    commandBus = app.commandBus;
  });

  beforeEach(async () => {
    await clearDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("register user and get profile successfully", async () => {
    const id = await commandBus.execute<string>(
      new RegisterUserCommand("test@kpi.ua", "test_user", "pass")
    );

    expect(id).toBeDefined();
    expect(typeof id).toBe("string");

    const user = await queryBus.execute<GetUserProfileDtoRes>(new GetUserProfileQuery(id));

    expect(user.login).toBe("test_user");
    expect(user.email).toBe("test@kpi.ua");
    expect(user.role).toBe(UserRole.LISTENER);
  });

  it("throws ConflictException when registering user with existing email", async () => {
    await commandBus.execute(new RegisterUserCommand("test@kpi.ua", "test_user", "pass"));

    const duplicatedEmail = new RegisterUserCommand("test@kpi.ua", "another_user", "pass");

    await expect(commandBus.execute(duplicatedEmail)).rejects.toThrow(ConflictException);
  });

  it("throws ConflictException when registering user with existing login", async () => {
    await commandBus.execute(new RegisterUserCommand("test@kpi.ua", "test_user", "pass"));

    const duplicatedLogin = new RegisterUserCommand("another@kpi.ua", "test_user", "pass");
    await expect(commandBus.execute(duplicatedLogin)).rejects.toThrow(ConflictException);
  });

  it("return accessToken when user is registered and logged in", async () => {
    await commandBus.execute(new RegisterUserCommand("test@kpi.ua", "test_user", "pass"));

    const res = await requestContextStorage.run(
      {
        businessProcessId: "test-business-process-id",
        config: testConfig
      },
      async () => {
        return queryBus.execute<LoginUserDtoRes>(new LoginUserQuery("test_user", "pass"));
      }
    );

    expect(res.accessToken).toBeDefined();
    expect(typeof res.accessToken).toBe("string");
  });

  it("throws BadRequestException when user logs in with incorrect password", async () => {
    await commandBus.execute(new RegisterUserCommand("test@kpi.ua", "test_user", "pass"));

    const loginQuery = new LoginUserQuery("test_user", "pass1");
    await expect(queryBus.execute(loginQuery)).rejects.toThrow(BadRequestException);
  });

  it("throws NotFoundException when user logs in with non-existent username", async () => {
    await commandBus.execute(new RegisterUserCommand("test@kpi.ua", "test_user", "pass"));

    const loginQuery = new LoginUserQuery("fail_user", "pass");
    await expect(queryBus.execute(loginQuery)).rejects.toThrow(NotFoundException);
  });
});
