import type { GraphQLSchema } from "graphql";
import { mapSchema, MapperKind, getDirective } from "@graphql-tools/utils";
import { getRequestContext, type UserContext } from "../../../../core/config/request-context";
import { UnauthorizedException } from "../../../../domain/common/domain-errors/unauthorized.exception";
import { ForbiddenException } from "../../../../domain/common/domain-errors/forbidden.exception";
import type { GraphQLPreExecutionContext } from "../../../../core/common/plugins/graphql.plugin";

export const authDirective = (schema: GraphQLSchema) => {
  const directiveName = "auth";

  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD](field) {
      const authDirective = getDirective(schema, field, directiveName)?.[0];
      if (authDirective) {
        const { resolve } = field;
        const { roles } = authDirective;

        field.resolve = async (_parent, args, context: GraphQLPreExecutionContext, info) => {
          const { user, authError } = getRequestContext();

          if (!user) {
            const errorToThrow = authError
              ? authError
              : new UnauthorizedException("User data is not available");
            throw errorToThrow;
          }

          if (roles && !roles.includes(user.role)) {
            throw new ForbiddenException(`You can't access with role: ${user.role}`);
          }

          context.user = user;
          return resolve!.call(this, _parent, args, context, info);
        };
      }
    }
  });
};
