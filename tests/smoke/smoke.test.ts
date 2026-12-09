import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { configureApp } from "../../src/core/configureApp";
import "dotenv/config";

describe("GraphQL API smoke tests", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    const smokeConfig = {
      NODE_ENV: "test" as const,
      PORT: 0,
      HOST: "test",
      POSTGRES_URL: process.env.POSTGRES_TEST_URL as string,
      JWT_SECRET: "example",
      JWT_EXPIRES_IN: "1h",
      GIT_SHA: "dev"
    };

    app = configureApp(false, smokeConfig);
    await app.ready();
  });

  afterEach(async () => {
    await app.orm.schema.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  const graphqlRequest = async (
    query: string,
    variables?: Record<string, unknown>,
    token?: string
  ) => {
    const response = await app.inject({
      method: "POST",
      url: "/graphql",
      payload: {
        query,
        variables
      },
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${token ?? ""}`
      }
    });

    const body = await response.json();
    return body;
  };

  it("health query smoke", async () => {
    const result = await graphqlRequest("query { version }");

    expect(result.errors).toBeUndefined();
    expect(result.data?.version).toBe("dev");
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

    const loginRes = await graphqlRequest(
      "query($login: String!, $password: String!) { loginUser(login: $login, password: $password) { accessToken } }",
      {
        login: `smoke-user`,
        password: "pass-1234"
      }
    );

    const token = loginRes.data?.loginUser?.accessToken;
    expect(loginRes.errors).toBeUndefined();
    expect(token).toBeDefined();

    const result = await graphqlRequest(
      "query { getUserProfile { id email login role subscriptionsCount } }",
      undefined,
      token
    );

    expect(result.errors).toBeUndefined();
    expect(result.data?.getUserProfile).toBeDefined();
    expect(result.data?.getUserProfile?.id).toBe(registerRes.data?.registerUser?.id);
    expect(result.data?.getUserProfile?.email).toBe("user-test@example.com");
    expect(result.data?.getUserProfile?.login).toBe("smoke-user");
    expect(result.data?.getUserProfile?.role).toBe("LISTENER");
    expect(result.data?.getUserProfile?.subscriptionsCount).toBe(0);
  });
});
