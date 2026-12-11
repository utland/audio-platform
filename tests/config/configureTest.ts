import type { FastifyInstance } from "fastify";
import { configureApp } from "../../src/core/configureApp";
import "dotenv/config";

export const testConfig = {
  NODE_ENV: "test" as const,
  PORT: 0,
  HOST: "test",
  POSTGRES_URL: process.env.POSTGRES_TEST_URL as string,
  JWT_SECRET: "example",
  JWT_EXPIRES_IN: "1h",
  GIT_SHA: "dev"
};

export const buildTestApp = async () => {
  const app = configureApp(false, testConfig);

  const conn = app.orm.em.getConnection();

  await conn.execute(
    "TRUNCATE TABLE track_user, user_artist, social_link, playlist_tracks, playlists, tracks, albums, artists, users RESTART IDENTITY CASCADE"
  );

  await app.ready();

  return app;
};

export const clearDatabase = async (app: FastifyInstance) => {
  await app.orm.schema.clear();
};
