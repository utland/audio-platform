import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { configureApp } from "../../src/main.js";

describe("GraphQL API smoke tests", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    const smokeConfig = {
      NODE_ENV: "test" as const,
      PORT: 0,
      HOST: "test"
    };

    app = configureApp(false, smokeConfig);
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  const graphqlRequest = async (query: string, variables?: Record<string, unknown>) => {
    const response = await app.inject({
      method: "POST",
      url: "/graphql",
      payload: {
        query,
        variables
      }
    });

    const body = await response.json();
    return body;
  };

  it("health query smoke", async () => {
    const result = await graphqlRequest("query { health }");

    expect(result.errors).toBeUndefined();
    expect(result.data?.health).toBe("ok");
  });

  it("registerUser mutation smoke", async () => {
    const result = await graphqlRequest(
      "mutation($email: String!, $login: String!, $password: String!) { registerUser(email: $email, login: $login, password: $password) { message } }",
      {
        email: `user@example.com`,
        login: `smoke_user`,
        password: "pass_1234"
      }
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.registerUser?.message).toBe("User is successfully registered");
  });

  it("getUserProfile query smoke", async () => {
    const result = await graphqlRequest(
      'query { getUserProfile(id: "1") { id email login role subscriptionsCount } }'
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.getUserProfile).toBeDefined();
    expect(result.data?.getUserProfile?.id).toBe("1");
    expect(result.data?.getUserProfile?.email).toBe("user@example.com");
    expect(result.data?.getUserProfile?.login).toBe("user");
    expect(result.data?.getUserProfile?.role).toBe("LISTENER");
    expect(result.data?.getUserProfile?.subscriptionsCount).toBe(0);
  });
});
