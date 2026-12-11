import { GraphQLError } from "graphql";
import type { MercuriusOptions } from "mercurius";
import {
  CheckConstraintViolationException,
  DriverException,
  ForeignKeyConstraintViolationException,
  NotNullConstraintViolationException,
  UniqueConstraintViolationException
} from "@mikro-orm/core";
import { BaseDomainError } from "../../../domain/common/domain-objects/domain-error";
import { BaseDomainError as TrackDomainError } from "@audio-platform/track";

type GraphQLErrorFormatter = NonNullable<MercuriusOptions["errorFormatter"]>;

const buildGraphQLError = (
  baseError: GraphQLError,
  message: string,
  status: number,
  code: string
): GraphQLError => {
  return new GraphQLError(message, {
    nodes: baseError.nodes || null,
    source: baseError.source || null,
    positions: baseError.positions || null,
    path: baseError.path || null,
    originalError: baseError.originalError || null,
    extensions: {
      status,
      code
    }
  });
};

export const errorHandler: GraphQLErrorFormatter = (result, context) => {
  const formattedErrors = (result.errors ?? []).map((error) => {
    const originalError = error.originalError;

    if (!originalError) {
      context.app.log.warn(
        { status: 400, code: "BAD_USER_INPUT", path: error.path },
        error.message
      );
      return buildGraphQLError(error, error.message, 400, "BAD_USER_INPUT");
    }

    if (originalError instanceof BaseDomainError || originalError instanceof TrackDomainError) {
      context.app.log.warn(
        {
          status: originalError.status,
          code: originalError.error,
          path: error.path
        },
        originalError.message
      );

      return buildGraphQLError(
        error,
        originalError.message,
        originalError.status,
        originalError.error
      );
    }

    if (originalError instanceof UniqueConstraintViolationException) {
      context.app.log.warn(
        { status: 409, code: "CONFLICT", path: error.path },
        originalError.message
      );
      return buildGraphQLError(
        error,
        "Resource with the same unique key already exists",
        409,
        "CONFLICT"
      );
    }

    if (originalError instanceof ForeignKeyConstraintViolationException) {
      context.app.log.warn(
        { status: 404, code: "FOREIGN_KEY_VIOLATION", path: error.path },
        originalError.message
      );
      return buildGraphQLError(
        error,
        "Referenced entity does not exist",
        404,
        "FOREIGN_KEY_VIOLATION"
      );
    }

    if (
      originalError instanceof NotNullConstraintViolationException ||
      originalError instanceof CheckConstraintViolationException
    ) {
      context.app.log.warn(
        { status: 400, code: "DB_CONSTRAINT_VIOLATION", path: error.path },
        originalError.message
      );
      return buildGraphQLError(
        error,
        "Database constraint violation",
        400,
        "DB_CONSTRAINT_VIOLATION"
      );
    }

    if (originalError instanceof DriverException) {
      context.app.log.error({ err: originalError, path: error.path }, "Database driver error");
      return buildGraphQLError(error, "Database operation failed", 503, "DATABASE_UNAVAILABLE");
    }

    context.app.log.error({ err: originalError, path: error.path }, originalError.message);
    return buildGraphQLError(error, "Internal server error", 500, "INTERNAL_SERVER_ERROR");
  });

  return {
    statusCode: 200,
    response: {
      data: result.data ?? null,
      errors: formattedErrors
    }
  };
};
