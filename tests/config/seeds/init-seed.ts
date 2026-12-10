import "dotenv/config";
import { MikroORM } from "@mikro-orm/postgresql";
import { createOrmOptions } from "../../../src/core/common/db/orm.options";
import { EntityBuild } from "../entityBuild";

const nodeEnv = process.env.NODE_ENV ?? "development";
if (nodeEnv === "production" || nodeEnv === "staging") {
  throw new Error(`Seeding is strictly forbidden in ${nodeEnv} environment`);
}

const seed = async () => {
  const postgresUrl = process.env.POSTGRES_URL;

  const orm = await MikroORM.init({
    ...createOrmOptions(postgresUrl, "schema"),
    allowGlobalContext: true
  });

  const conn = orm.em.getConnection();
  await conn.execute(
    "TRUNCATE TABLE track_user, user_artist, social_link, playlist_tracks, playlists, tracks, albums, artists, users RESTART IDENTITY CASCADE"
  );

  const builder = new EntityBuild(orm);
  await builder.createUser("dev_user", "dev@audio.local");

  await orm.close(true);
};

seed().catch((err) => {
  console.error("Error during seeding:", err);
  process.exit(1);
});
