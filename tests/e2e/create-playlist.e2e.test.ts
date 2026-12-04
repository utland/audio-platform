import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildTestApp, clearDatabase } from "../config/configureTest.js";
import { EntityBuild } from "../config/entityBuild.js";

describe("E2E: Create Playlist with Tracks", () => {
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

  it("register -> login -> getUserProfile", async () => {
    const login = "e2e_user_1";
    const email = "e2e_user_1@example.com";
    const password = "pass_1234";

    const registerResult = await graphqlRequest(
      "mutation($email: String!, $login: String!, $password: String!) { registerUser(email: $email, login: $login, password: $password) { message id } }",
      { email, login, password }
    );

    expect(registerResult.errors).toBeUndefined();
    expect(registerResult.data?.registerUser?.message).toBe("User is successfully registered");
    expect(registerResult.data?.registerUser?.id).toBeDefined();

    const loginResult = await graphqlRequest(
      "query($login: String!, $password: String!) { loginUser(login: $login, password: $password) { accessToken } }",
      { login, password }
    );

    expect(loginResult.errors).toBeUndefined();
    const token = loginResult.data?.loginUser?.accessToken;
    expect(token).toBeDefined();

    const profileResult = await graphqlRequest(
      "query { getUserProfile { id email login role subscriptionsCount } }",
      undefined,
      token
    );

    expect(profileResult.errors).toBeUndefined();
    expect(profileResult.data?.getUserProfile?.id).toBe(registerResult.data?.registerUser?.id);
    expect(profileResult.data?.getUserProfile?.email).toBe(email);
    expect(profileResult.data?.getUserProfile?.login).toBe(login);
    expect(profileResult.data?.getUserProfile?.role).toBe("LISTENER");
    expect(profileResult.data?.getUserProfile?.subscriptionsCount).toBe(0);
  });

  it("register -> login -> createPlaylist -> addTrackToPlaylist -> getPlaylistWithTracks", async () => {
    const login = "e2e_user_2";
    const email = "e2e_user_2@example.com";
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

    const createPlaylistResult = await graphqlRequest(
      "mutation($title: String!, $isPublic: Boolean!, $imgUrl: String) { createPlaylist(title: $title, isPublic: $isPublic, imgUrl: $imgUrl) { message id } }",
      { title: "My playlist", isPublic: true, imgUrl: "cover.png" },
      token
    );

    const playlistId = createPlaylistResult.data?.createPlaylist?.id;
    expect(createPlaylistResult.errors).toBeUndefined();
    expect(createPlaylistResult.data?.createPlaylist?.message).toBe(
      "Playlist is successfully created"
    );
    expect(playlistId).toBeDefined();

    const [id1, id2, id3] = await entityBuild.createTracks(3);

    const addTrackResult = await graphqlRequest(
      "mutation($playlistId: ID!, $trackId: ID!) { addTrackToPlaylist(playlistId: $playlistId, trackId: $trackId) { message } }",
      { playlistId, trackId: id1 },
      token
    );

    expect(addTrackResult.errors).toBeUndefined();
    expect(addTrackResult.data?.addTrackToPlaylist?.message).toBe(
      "Track is successfully added to playlist"
    );

    await graphqlRequest(
      "mutation($playlistId: ID!, $trackId: ID!) { addTrackToPlaylist(playlistId: $playlistId, trackId: $trackId) { message } }",
      { playlistId, trackId: id2 },
      token
    );

    await graphqlRequest(
      "mutation($playlistId: ID!, $trackId: ID!) { addTrackToPlaylist(playlistId: $playlistId, trackId: $trackId) { message } }",
      { playlistId, trackId: id3 },
      token
    );

    const getPlaylistResult = await graphqlRequest(
      "query($id: ID!) { getPlaylistWithTracks(id: $id) { name ownerId isPublic imgUrl tracks { trackId title views } } }",
      { id: playlistId }
    );

    expect(getPlaylistResult.errors).toBeUndefined();
    expect(getPlaylistResult.data?.getPlaylistWithTracks?.name).toBe("My playlist");
    expect(getPlaylistResult.data?.getPlaylistWithTracks?.isPublic).toBe(true);
    expect(getPlaylistResult.data?.getPlaylistWithTracks?.imgUrl).toBe("cover.png");
    expect(getPlaylistResult.data?.getPlaylistWithTracks?.tracks.length).toBe(3);
  });

  it("returns UnauthorizedException when protected mutation called without token", async () => {
    const result = await graphqlRequest(
      "mutation($title: String!, $isPublic: Boolean!, $imgUrl: String) { createPlaylist(title: $title, isPublic: $isPublic, imgUrl: $imgUrl) { message id } }",
      { title: "No token playlist", isPublic: true, imgUrl: "" }
    );

    expect(result.data).toBeNull();
    expect(result.errors).toBeDefined();
    expect(result.errors[0].message).toBe("Authorization Header is empty");
    expect(result.errors[0].extensions?.status).toBe(401);
    expect(result.errors[0].extensions?.code).toBe("UnauthorizedException");
  });
});
