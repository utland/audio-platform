import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { Artist } from "../../src/domain/artist/entities/artist.entity.js";
import { User, UserRole } from "../../src/domain/user/entities/user.entity.js";
import { buildTestApp, clearDatabase } from "../config/configureTest.js";
import { MicroOrmUserRepository } from "../../src/infrastructure/persistence/user/repositories/user.microorm-repository.js";
import { MicroOrmArtistRepository } from "../../src/infrastructure/persistence/artist/repositories/artist.microorm-repository.js";
import { MikroOrmUnitOfWork } from "../../src/infrastructure/persistence/common/microorm-unit-of-work.js";
import { QueryBus } from "../../src/application/common/cqs-buses/query-bus.js";
import { CommandBus } from "../../src/application/common/cqs-buses/command-bus.js";
import { EntityBuild } from "../config/entityBuild.js";
import { RegisterArtistCommand } from "../../src/application/artist/commands/register-artist/register-artist.command.js";
import { execute } from "graphql";
import { GetUserProfileDtoRes } from "../../src/application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import { GetUserProfileQuery } from "../../src/application/user/queries/get-user-profile/get-user-profile.query.js";
import { BadRequestException } from "../../src/domain/common/domain-errors/bad-request.exception.js";

describe("Integration: Artist Transaction (UnitOfWork)", () => {
  let app: FastifyInstance;
  let queryBus: QueryBus;
  let commandBus: CommandBus;
  let entityBuild: EntityBuild;

  beforeAll(async () => {
    app = await buildTestApp();
    queryBus = app.queryBus;
    commandBus = app.commandBus;
    entityBuild = new EntityBuild(app.orm);
  });

  beforeEach(async () => {
    await clearDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it("check transaction: should update user.role when creating of artist", async () => {
    const user = await entityBuild.createUser("user_test", "gjhgjhg@.com");

    await commandBus.execute(new RegisterArtistCommand(user.login, "stage", "bio", "photo_url"));

    const userToCheck = await queryBus.execute<GetUserProfileDtoRes>(
      new GetUserProfileQuery(user.id)
    );
    expect(userToCheck.role).toBe(UserRole.ARTIST);
  });

  it("check transaction: fails updated user.role when creating of artist is failed", async () => {
    const user = await entityBuild.createUser("user_test", "gjhgjhg@.com");

    await expect(
      commandBus.execute(new RegisterArtistCommand(user.login, "st", "bio", "photo_url"))
    ).rejects.toThrow(BadRequestException);

    const userToCheck = await queryBus.execute<GetUserProfileDtoRes>(
      new GetUserProfileQuery(user.id)
    );
    expect(userToCheck.role).toBe(UserRole.LISTENER);
  });
});
