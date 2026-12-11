import "dotenv/config";
import { faker } from "@faker-js/faker";
import { MikroORM, type Connection } from "@mikro-orm/postgresql";
import { createOrmOptions } from "../../../src/core/common/db/orm.options";

const nodeEnv = process.env.NODE_ENV ?? "development";
if (nodeEnv === "production" || nodeEnv === "staging") {
  throw new Error(`Seeding is strictly forbidden in ${nodeEnv} environment`);
}

const COUNTS = {
  users: 5_000,
  artists: 1_000,
  albums: 5_000,
  tracks: 100_000,
  playlists: 3_000,
  tracksPerPlaylist: 20, // 60 000 in playlist_tracks
  linksPerArtist: 3, // 3 000 in social_link
  artistsPerUser: 5, // 25 000 in user_artist
  likedTracksPerUser: 20 // 100 000 in track_user
};

const BATCH_SIZE = 2_000;
const DUMMY_PASSWORD_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.7E8kR0xV1E7G9n.2C1oF6x1K8v2e";
const SOCIAL_PLATFORMS = ["Spotify", "YouTube", "Instagram", "SoundCloud", "X"];

async function insertInBatches<T extends Record<string, unknown>>(
  conn: Connection,
  tableName: string,
  rows: T[]
): Promise<void> {
  if (rows.length === 0) return;

  const columns = Object.keys(rows[0]);
  const colList = columns.map((c) => `"${c}"`).join(", ");
  const rowPlaceholder = `(${columns.map(() => "?").join(", ")})`;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const placeholders = chunk.map(() => rowPlaceholder).join(", ");
    const params = chunk.flatMap((row) => columns.map((col) => row[col]));

    await conn.execute(`INSERT INTO "${tableName}" (${colList}) VALUES ${placeholders}`, params);
  }
}

async function seed(): Promise<void> {
  faker.seed(42);

  const orm = await MikroORM.init({
    ...createOrmOptions(process.env.POSTGRES_URL!, "schema"),
    allowGlobalContext: true
  });

  const conn = orm.em.getConnection();

  await conn.execute(
    "TRUNCATE TABLE track_user, user_artist, social_link, playlist_tracks, playlists, tracks, albums, artists, users RESTART IDENTITY CASCADE"
  );

  const users = Array.from({ length: COUNTS.users }, (_, i) => ({
    id: faker.string.uuid(),
    email: `user_${i}_${faker.internet.email().toLowerCase()}`,
    login: `user_${i}_${faker.internet.username().toLowerCase().slice(0, 15)}`,
    password_hash: DUMMY_PASSWORD_HASH,
    role: i < COUNTS.artists ? "ARTIST" : "LISTENER",
    created_at: faker.date.past({ years: 2 }),
    updated_at: faker.date.recent({ days: 30 })
  }));
  await insertInBatches(conn, "users", users);
  console.log(`Inserted ${users.length} users`);

  const artists = users.slice(0, COUNTS.artists).map((user) => ({
    id: faker.string.uuid(),
    user_id: user.id,
    name: faker.person.fullName(),
    bio: faker.lorem.paragraph(),
    photo_url: faker.image.url(),
    verified: faker.datatype.boolean({ probability: 0.3 }),
    created_at: faker.date.past({ years: 4 }),
    updated_at: faker.date.recent({ days: 30 })
  }));
  await insertInBatches(conn, "artists", artists);
  console.log(`Inserted ${artists.length} artists`);

  const socialLinks: Array<{
    id: string;
    platform: string;
    url: string;
    artist_id: string;
  }> = [];
  for (const artist of artists) {
    const platforms = faker.helpers.arrayElements(SOCIAL_PLATFORMS, COUNTS.linksPerArtist);
    for (const platform of platforms) {
      socialLinks.push({
        id: faker.string.uuid(),
        platform,
        url: faker.internet.url(),
        artist_id: artist.id
      });
    }
  }
  await insertInBatches(conn, "social_link", socialLinks);
  console.log(`Inserted ${socialLinks.length} social_link records`);

  const userArtists: Array<{
    id: string;
    user_id: string;
    artist_id: string;
  }> = [];
  for (const user of users) {
    const subscribedArtists = faker.helpers.arrayElements(artists, COUNTS.artistsPerUser);
    for (const artist of subscribedArtists) {
      userArtists.push({
        id: faker.string.uuid(),
        user_id: user.id,
        artist_id: artist.id
      });
    }
  }
  await insertInBatches(conn, "user_artist", userArtists);
  console.log(`Inserted ${userArtists.length} user_artist records`);

  const albums = Array.from({ length: COUNTS.albums }, () => {
    const artist = faker.helpers.arrayElement(artists);
    return {
      id: faker.string.uuid(),
      artist_id: artist.id,
      title: faker.music.album(),
      release_date: faker.date.past({ years: 10 }),
      img_url: faker.image.url(),
      is_closed: false,
      created_at: faker.date.past({ years: 1 }),
      updated_at: faker.date.recent({ days: 30 })
    };
  });
  await insertInBatches(conn, "albums", albums);
  console.log(`Inserted ${albums.length} albums`);

  const tracks = Array.from({ length: COUNTS.tracks }, () => {
    const album = faker.helpers.arrayElement(albums);
    return {
      id: faker.string.uuid(),
      album_id: album.id,
      artist_id: album.artist_id,
      title: `${faker.music.songName()} (${faker.music.genre()})`,
      views: faker.number.int({ min: 0, max: 1_000_000 }),
      duration: faker.number.int({ min: 60, max: 600 }),
      audio_url: faker.internet.url(),
      created_at: faker.date.past({ years: 5 }),
      updated_at: faker.date.recent({ days: 30 })
    };
  });
  await insertInBatches(conn, "tracks", tracks);
  console.log(`Inserted ${tracks.length} tracks`);

  const trackUsers: Array<{
    id: string;
    track_id: string;
    user_id: string;
  }> = [];
  for (const user of users) {
    const likedTracks = faker.helpers.arrayElements(tracks, COUNTS.likedTracksPerUser);
    for (const track of likedTracks) {
      trackUsers.push({
        id: faker.string.uuid(),
        track_id: track.id,
        user_id: user.id
      });
    }
  }
  await insertInBatches(conn, "track_user", trackUsers);
  console.log(`Inserted ${trackUsers.length} track_user records`);

  const playlists = Array.from({ length: COUNTS.playlists }, () => {
    const owner = faker.helpers.arrayElement(users);
    return {
      id: faker.string.uuid(),
      owner_id: owner.id,
      name: `${faker.word.adjective()} ${faker.music.genre()} mix`,
      is_public: faker.datatype.boolean({ probability: 0.8 }),
      created_at: faker.date.past({ years: 1 }),
      img_url: faker.image.url(),
      updated_at: faker.date.recent({ days: 30 })
    };
  });
  await insertInBatches(conn, "playlists", playlists);
  console.log(`Inserted ${playlists.length} playlists`);

  const playlistTracks: Array<{
    id: string;
    playlist_id: string;
    track_id: string;
    date_added: Date;
  }> = [];
  for (const playlist of playlists) {
    const pickedTracks = faker.helpers.arrayElements(tracks, COUNTS.tracksPerPlaylist);
    for (const track of pickedTracks) {
      playlistTracks.push({
        id: faker.string.uuid(),
        playlist_id: playlist.id,
        track_id: track.id,
        date_added: faker.date.past({ years: 1 })
      });
    }
  }
  await insertInBatches(conn, "playlist_tracks", playlistTracks);
  console.log(`Inserted ${playlistTracks.length} playlist_tracks links`);

  await orm.close(true);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
