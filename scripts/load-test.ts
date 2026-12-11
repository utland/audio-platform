import "dotenv/config";
import autocannon from "autocannon";
import { MikroORM } from "@mikro-orm/postgresql";
import { createOrmOptions } from "../src/core/common/db/orm.options.js";

const URL = process.env.TARGET_URL || "http://localhost:3000";
const RUNS = Number(process.env.RUNS || 1);
const DURATION = Number(process.env.DURATION || 10);
const FILTER = process.env.SCENARIO || "all";

interface Scenario {
  module: string;
  name: string;
  requests: autocannon.Request[];
}

interface SampleData {
  albumIds: string[];
  playlistIds: string[];
  trackIds: string[];
  artistIds: string[];
}

async function getSampleIds(): Promise<SampleData> {
  const orm = await MikroORM.init({
    ...createOrmOptions(process.env.POSTGRES_URL!, "schema"),
    allowGlobalContext: true
  });
  const conn = orm.em.getConnection();

  const [albums, playlists, tracks, artists] = await Promise.all([
    conn.execute<{ id: string }[]>(`SELECT DISTINCT album_id AS id FROM tracks LIMIT 25`),
    conn.execute<{ id: string }[]>(
      `SELECT DISTINCT playlist_id AS id FROM playlist_tracks LIMIT 25`
    ),
    conn.execute<{ id: string }[]>(`SELECT id FROM tracks LIMIT 25`),
    conn.execute<{ id: string }[]>(`SELECT id FROM artists LIMIT 25`)
  ]);

  await orm.close(true);

  return {
    albumIds: albums.map((a) => a.id),
    playlistIds: playlists.map((p) => p.id),
    trackIds: tracks.map((t) => t.id),
    artistIds: artists.map((ar) => ar.id)
  };
}

async function gqlRequest(query: string, variables?: Record<string, unknown>, token?: string) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token) {
    headers.authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${URL}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables })
  });

  return res.json();
}

async function setupBenchmarkUser() {
  const suffix = Date.now();
  const login = `bench_${suffix}`;
  const email = `bench_${suffix}@test.local`;
  const password = "BenchPassword123!";

  const reg = await gqlRequest(
    `mutation ($email: String!, $login: String!, $password: String!) {
      registerUser(email: $email, login: $login, password: $password) { id message }
    }`,
    { email, login, password }
  );

  if (reg.errors) {
    throw new Error(`Cannot create benchmark user: \n${JSON.stringify(reg.errors, null, 2)}`);
  }

  const auth = await gqlRequest(
    `query ($login: String!, $password: String!) {
      loginUser(login: $login, password: $password) { accessToken }
    }`,
    { login, password }
  );

  if (auth.errors || !auth.data?.loginUser?.accessToken) {
    throw new Error(`Cannot login benchmark user: \n${JSON.stringify(auth, null, 2)}`);
  }

  return {
    login,
    password,
    token: auth.data.loginUser.accessToken as string
  };
}

function buildScenarios(
  sample: SampleData,
  auth: { login: string; password: string; token: string }
): Scenario[] {
  const jsonHeaders = { "content-type": "application/json" };
  const authHeaders = {
    "content-type": "application/json",
    authorization: `Bearer ${auth.token}`
  };

  return [
    {
      module: "artist",
      name: "getArtistInfo (PK lookup)",
      requests: sample.artistIds.map((artistId) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `query ($artistId: ID!) { getArtistInfo(artistId: $artistId) { name bio } }`,
          variables: { artistId }
        })
      }))
    },
    {
      module: "track",
      name: "getTrackById (PK lookup)",
      requests: sample.trackIds.map((id) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `query ($id: ID!) { getTrackById(id: $id) { title audioUrl albumName albumImageUrl artistName } }`,
          variables: { id }
        })
      }))
    },
    {
      module: "track",
      name: "listTracks (deep OFFSET scan)",
      requests: [0, 1000, 10000, 50000].map((offset) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `query ($limit: Int, $offset: Int) {
            listTracks(limit: $limit, offset: $offset) { id title durationSec playsCount }
          }`,
          variables: { limit: 20, offset }
        })
      }))
    },
    {
      module: "track",
      name: "recordTrackPlay (UPDATE lock contention)",
      requests: sample.trackIds.map((trackId) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `mutation ($trackId: ID!) { recordTrackPlay(trackId: $trackId) { message } }`,
          variables: { trackId }
        })
      }))
    },
    {
      module: "album",
      name: "getAlbumWithTracks (FK join)",
      requests: sample.albumIds.map((id) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `query ($id: ID!) {
            getAlbumWithTracks(id: $id) {
              title
              releaseDate
              tracks { trackId title views }
            }
          }`,
          variables: { id }
        })
      }))
    },
    {
      module: "playlist",
      name: "getPlaylistWithTracks (M:N join)",
      requests: sample.playlistIds.map((id) => ({
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          query: `query ($id: ID!) {
            getPlaylistWithTracks(id: $id) {
              name
              ownerId
              isPublic
              tracks { trackId title views }
            }
          }`,
          variables: { id }
        })
      }))
    },
    {
      module: "playlist",
      name: "createPlaylist (auth INSERT)",
      requests: [
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({
            query: `mutation { createPlaylist(title: "LoadTest Playlist", isPublic: true) { id message } }`
          })
        }
      ]
    },
    {
      module: "user",
      name: "getUserProfile (auth context)",
      requests: [
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({
            query: `query { getUserProfile { id email login role subscriptionsCount } }`
          })
        }
      ]
    },
    {
      module: "user",
      name: "loginUser (CPU password hash)",
      requests: [
        {
          method: "POST",
          headers: jsonHeaders,
          body: JSON.stringify({
            query: `query ($login: String!, $password: String!) {
              loginUser(login: $login, password: $password) { accessToken }
            }`,
            variables: { login: auth.login, password: auth.password }
          })
        }
      ]
    }
  ];
}

async function verifyScenarios(scenarios: Scenario[]): Promise<void> {
  for (const scenario of scenarios) {
    const sampleReq = scenario.requests[0];
    const res = await fetch(`${URL}/graphql`, {
      method: "POST",
      headers: sampleReq.headers as Record<string, string>,
      body: sampleReq.body as string
    });

    const json = await res.json();

    if (json.errors?.length || !json.data) {
      throw new Error(
        `Scenario [${scenario.module}: ${scenario.name}] failed during verification:\n` +
          `Request: ${sampleReq.body}\n` +
          `Response: ${JSON.stringify(json, null, 2)}`
      );
    }
  }
  console.log(`Pre-flight check OK: All ${scenarios.length} scenarios are valid.`);
}

function runPass(requests: autocannon.Request[]): Promise<autocannon.Result> {
  return new Promise((resolve, reject) => {
    const instance = autocannon(
      {
        url: `${URL}/graphql`,
        connections: 50,
        duration: DURATION,
        requests
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    autocannon.track(instance, { renderProgressBar: true });
  });
}

async function main() {
  const versionRes = await fetch(`${URL}/version`).catch(() => null);
  if (versionRes?.ok) {
    console.log("Target build:", await versionRes.json());
  }

  const [sample, auth] = await Promise.all([getSampleIds(), setupBenchmarkUser()]);
  let scenarios = buildScenarios(sample, auth);

  if (FILTER !== "all") {
    scenarios = scenarios.filter((s) => s.module === FILTER);
  }

  await verifyScenarios(scenarios);

  const summary: Array<{
    module: string;
    scenario: string;
    run: number;
    rps_avg: number;
    p50_ms: number;
    p90_ms: number;
    p97_5_ms: number;
    p99_ms: number;
    errors: number;
  }> = [];

  for (const scenario of scenarios) {
    for (let run = 1; run <= RUNS; run++) {
      console.log(`\n=== [${scenario.module}] ${scenario.name} (Run ${run}/${RUNS}) ===`);
      const res = await runPass(scenario.requests);
      summary.push({
        module: scenario.module,
        scenario: scenario.name,
        run,
        rps_avg: res.requests.average,
        p50_ms: res.latency.p50,
        p90_ms: res.latency.p90,
        p97_5_ms: res.latency.p97_5,
        p99_ms: res.latency.p99,
        errors: res.errors + res.non2xx
      });
    }
  }

  console.log("\n=== Full System Benchmark Summary ===");
  console.table(summary);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
