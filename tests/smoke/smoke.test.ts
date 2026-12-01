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
    const registerRes = await graphqlRequest(
      "mutation($email: String!, $login: String!, $password: String!) { registerUser(email: $email, login: $login, password: $password) { message, id } }",
      {
        email: `user-test@example.com`,
        login: `smoke-user`,
        password: "pass-1234"
      }
    );

    const userId = registerRes.data?.registerUser?.id;
    console.log(userId);
    const result = await graphqlRequest(
      "query($id: ID!) { getUserProfile(id: $id) { id email login role subscriptionsCount } }",
      { id: userId }
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.getUserProfile).toBeDefined();
    expect(result.data?.getUserProfile?.id).toBe(userId);
    expect(result.data?.getUserProfile?.email).toBe("user-test@example.com");
    expect(result.data?.getUserProfile?.login).toBe("smoke-user");
    expect(result.data?.getUserProfile?.role).toBe("LISTENER");
    expect(result.data?.getUserProfile?.subscriptionsCount).toBe(0);
  });
});
