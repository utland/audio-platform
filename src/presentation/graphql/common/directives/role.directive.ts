import { getDirective, MapperKind, mapSchema } from "@graphql-tools/utils";
import type { GraphQLSchema } from "graphql";
import { UnauthorizedException } from "../../../../domain/common/domain-errors/unauthorized.exception";
import { ForbiddenException } from "../../../../domain/common/domain-errors/forbidden.exception";
import { getRequestContext } from "../../../../core/common/request-context";

export const roleDirective = (schema: GraphQLSchema) => {
  const directiveName = "role";

  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD](field) {
      const authDirective = getDirective(schema, field, directiveName)?.[0];
      if (authDirective) {
        const { resolve } = field;
        const { roles } = authDirective;

        field.resolve = async (_parent, args, context, info) => {
          const user = getRequestContext().user;
          if (!user) throw new UnauthorizedException("Unauthorized");

          if (roles && !roles.includes(user.role)) {
            throw new ForbiddenException(`You can't access with role: ${user.role}`);
          }

          return resolve!.call(this, _parent, args, context, info);
        };
      }
    }
  });
};
