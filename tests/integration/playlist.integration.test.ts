import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildTestApp, clearDatabase } from "../config/configureTest.js";
import { QueryBus } from "../../src/application/common/cqs-buses/query-bus.js";
import { CommandBus } from "../../src/application/common/cqs-buses/command-bus.js";
import { CreatePlaylistCommand } from "../../src/application/playlist/commands/create-playlist/create-playlist.command.js";
import { EntityBuild } from "../config/entityBuild.js";
import { NotFoundException } from "../../src/domain/common/domain-errors/not-found.exception.js";
import { AddTrackToPlaylistCommand } from "../../src/application/playlist/commands/add-track-to-playlist/add-track-to-playlist.command.js";
import { GetPlaylistTracksDtoRes } from "../../src/application/playlist/queries/get-playlist-tracks/get-playlist-tracks.dto-res.js";
import { GetPlaylistTracksQuery } from "../../src/application/playlist/queries/get-playlist-tracks/get-playlist-tracks.query.js";
import { RemoveTrackFromPlaylistCommand } from "../../src/application/playlist/commands/remove-track-from-playlist/remove-track-from-playlist.command.js";

describe("Integration: Playlist & Tracks Persistence", () => {
  let app: FastifyInstance;
  let queryBus: QueryBus;
  let commandBus: CommandBus;
  let entityBuilder: EntityBuild;

  let ownerId: string;

  beforeAll(async () => {
    app = await buildTestApp();
    queryBus = app.queryBus;
    commandBus = app.commandBus;
    entityBuilder = new EntityBuild(app.orm);
  });

  beforeEach(async () => {
    await clearDatabase(app);

    ownerId = (await entityBuilder.createUser()).id;
  });

  afterAll(async () => {
    await app.close();
  });

  it("create a new playlist successfully", async () => {
    const id = await commandBus.execute<string>(
      new CreatePlaylistCommand("playlist", ownerId, true, "test")
    );
    expect(id).toBeDefined();
    expect(typeof id).toBe("string");
  });

  it("throws NotFoundException when owner is not found", async () => {
    const wrongId = new CreatePlaylistCommand("playlist", "01", true, "test");
    await expect(commandBus.execute(wrongId)).rejects.toThrow(NotFoundException);
  });

  it("add a new track in playlist successfully", async () => {
    const playlistId = await commandBus.execute<string>(
      new CreatePlaylistCommand("playlist", ownerId, true, "test")
    );

    const [trackId] = await entityBuilder.createTracks(1);

    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, trackId, ownerId));

    const playlist = await queryBus.execute<GetPlaylistTracksDtoRes>(
      new GetPlaylistTracksQuery(playlistId)
    );
    expect(playlist.tracks.length).toBe(1);
    expect(playlist.tracks[0].trackId).toBe(trackId);
  });

  it("remove a track from playlist successfully", async () => {
    const playlistId = await commandBus.execute<string>(
      new CreatePlaylistCommand("playlist", ownerId, true, "test")
    );

    const [trackId] = await entityBuilder.createTracks(1);

    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, trackId, ownerId));

    await commandBus.execute<string>(
      new RemoveTrackFromPlaylistCommand(playlistId, trackId, ownerId)
    );

    const playlist = await queryBus.execute<GetPlaylistTracksDtoRes>(
      new GetPlaylistTracksQuery(playlistId)
    );
    expect(playlist.tracks.length).toBe(0);
  });

  it("should remove ONLY one track", async () => {
    const playlistId = await commandBus.execute<string>(
      new CreatePlaylistCommand("playlist", ownerId, true, "test")
    );

    const ids = await entityBuilder.createTracks(4);

    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, ids[0], ownerId));
    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, ids[1], ownerId));
    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, ids[2], ownerId));
    await commandBus.execute<string>(new AddTrackToPlaylistCommand(playlistId, ids[3], ownerId));

    await commandBus.execute<string>(
      new RemoveTrackFromPlaylistCommand(playlistId, ids[2], ownerId)
    );

    const playlist = await queryBus.execute<GetPlaylistTracksDtoRes>(
      new GetPlaylistTracksQuery(playlistId)
    );
    expect(playlist.tracks.length).toBe(3);
  });
});
