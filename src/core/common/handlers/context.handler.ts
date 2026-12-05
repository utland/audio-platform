import type { FastifyInstance, FastifyRequest } from "fastify";
import { getRequestContext, type UserContext } from "../../config/request-context";
import type { GraphQLPreExecutionContext } from "../plugins/graphql.plugin";
import { UnauthorizedException } from "../../../domain/common/domain-errors/unauthorized.exception";

export const contextHandler = async (
  request: FastifyRequest,
  fastify: FastifyInstance
): Promise<GraphQLPreExecutionContext> => {
  const store = getRequestContext();

  if (request.headers.authorization) {
    const [type, token] = request.headers.authorization.split(" ");
    if (token && type === "Bearer") {
      try {
        const user = (await fastify.jwtService.decrypt(token)) as UserContext;
        store.user = user;
      } catch (error) {
        store.authError = new UnauthorizedException("Token is invalid");
      }
    } else {
      store.authError = new UnauthorizedException("Token is absent");
    }
  } else {
    store.authError = new UnauthorizedException("Authorization Header is empty");
  }

  return { fastify: request.server };
};
