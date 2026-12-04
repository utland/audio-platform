import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildTestApp, clearDatabase } from "../config/configureTest.js";
import { EntityBuild } from "../config/entityBuild.js";
import { create } from "node:domain";

describe("E2E: Auth directive boundary", () => {
  let app: FastifyInstance;
  let entityBuild: EntityBuild;

  beforeAll(async () => {
    app = await buildTestApp();
    entityBuild = new EntityBuild(app.orm);
  });

  beforeEach(async () => {
    await clearDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  const graphqlRequest = async (
    query: string,
    variables?: Record<string, unknown>,
    token?: string
  ) => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json"
    };

    if (token) {
      headers.authorization = `Bearer ${token}`;
    }

    const response = await app.inject({
      method: "POST",
      url: "/graphql",
      payload: { query, variables },
      headers
    });

    return response.json();
  };

  it("register -> login -> createAlbum -> publishTrack -> getAlbumWithTracks", async () => {
    const login = "e2e_user_2";
    const email = "e2e_user_2@example.com";
    const password = "pass_1234";

    await graphqlRequest(
      "mutation($email: String!, $login: String!, $password: String!) { registerUser(email: $email, login: $login, password: $password) { id } }",
      { email, login, password }
    );

    const artistId = await entityBuild.createArtist(login);

    const loginResult = await graphqlRequest(
      "query($login: String!, $password: String!) { loginUser(login: $login, password: $password) { accessToken } }",
      { login, password }
    );

    const token = loginResult.data?.loginUser?.accessToken;
    expect(token).toBeDefined();

    const createAlbumResult = await graphqlRequest(
      "mutation($title: String!, $releaseYear: Int!, $coverUrl: String!) { createAlbum(title: $title, releaseYear: $releaseYear, coverUrl: $coverUrl) { id, message } }",
      {
        title: "Test Album",
        releaseYear: 2025,
        coverUrl: "test_cover_url"
      },
      token
    );

    const albumId = createAlbumResult.data?.createAlbum?.id;
    expect(createAlbumResult.errors).toBeUndefined();
    expect(albumId).toBeDefined();
    expect(createAlbumResult.data?.createAlbum?.message).toBe("Album is successfully created");

    const publishTrackResult = await graphqlRequest(
      "mutation($title: String!, $durationSec: Int!, $albumId: ID!, $audioUrl: String!) { publishTrack(title: $title, durationSec: $durationSec, albumId: $albumId, audioUrl: $audioUrl) { id, message } }",
      {
        title: "Test Track",
        durationSec: 200,
        albumId,
        audioUrl: "test_track_url"
      },
      token
    );

    const trackId = publishTrackResult.data?.publishTrack?.id;
    expect(publishTrackResult.errors).toBeUndefined();
    expect(trackId).toBeDefined();
    expect(publishTrackResult.data?.publishTrack?.message).toBe("Track is successfully published");

    const getAlbumWithTracksResult = await graphqlRequest(
      "query($id: ID!) { getAlbumWithTracks(id: $id) { title, tracks {title, trackId}  }  }",
      { id: albumId }
    );

    expect(getAlbumWithTracksResult.errors).toBeUndefined();
    expect(getAlbumWithTracksResult.data?.getAlbumWithTracks?.title).toBe("Test Album");
    expect(getAlbumWithTracksResult.data?.getAlbumWithTracks?.tracks[0]?.title).toBe("Test Track");
    expect(getAlbumWithTracksResult.data?.getAlbumWithTracks?.tracks[0]?.trackId).toBe(trackId);
  });

  it("returns ForbiddenException when role is insufficient for @auth directive", async () => {
    const login = "listener_only";
    const email = "listener_only@example.com";
    const password = "pass_1234";

    await graphqlRequest(
      "mutation($email: String!, $login: String!, $password: String!) { registerUser(email: $email, login: $login, password: $password) { id } }",
      { email, login, password }
    );

    const loginResult = await graphqlRequest(
      "query($login: String!, $password: String!) { loginUser(login: $login, password: $password) { accessToken } }",
      { login, password }
    );

    const token = loginResult.data?.loginUser?.accessToken;

    const result = await graphqlRequest(
      "mutation($login: String!, $stageName: String!, $bio: String, $photoUrl: String) { registerArtist(login: $login, stageName: $stageName, bio: $bio, photoUrl: $photoUrl) { message id } }",
      {
        login,
        stageName: "NotAllowed",
        bio: "bio",
        photoUrl: "photo.png"
      },
      token
    );

    expect(result.data).toBeNull();
    expect(result.errors).toBeDefined();
    expect(result.errors[0].message).toBe("You can't access with role: LISTENER");
    expect(result.errors[0].extensions?.status).toBe(403);
    expect(result.errors[0].extensions?.code).toBe("ForbiddenException");
  });
});
