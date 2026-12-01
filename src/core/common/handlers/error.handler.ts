import { GraphQLError } from "graphql";
import type { MercuriusOptions } from "mercurius";
import { BaseDomainError } from "../../../domain/common/domain-objects/domain-error";

type GraphQLErrorFormatter = NonNullable<MercuriusOptions["errorFormatter"]>;

export const errorHandler: GraphQLErrorFormatter = (result, context) => {
  const formatedError = (result.errors ?? []).map((error) => {
    if (error.originalError instanceof BaseDomainError) {
      context.app.log.warn(
        {
          status: error.originalError.status,
          code: error.originalError.error,
          path: error.path
        },
        error.message
      );

      return new GraphQLError(error.message, {
        nodes: error.nodes || null,
        source: error.source || null,
        positions: error.positions || null,
        path: error.path || null,
        originalError: error.originalError || null,
        extensions: {
          status: error.originalError.status,
          code: error.originalError.error
        }
      });
    }

    context.app.log.error({ err: error }, error.message);
    return error;
  });

  return {
    statusCode: 200,
    response: {
      data: result.data ?? null,
      errors: formatedError
    }
  };
};
