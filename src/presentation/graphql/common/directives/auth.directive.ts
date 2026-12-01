import type { GraphQLSchema } from "graphql";
import { mapSchema, MapperKind, getDirective } from "@graphql-tools/utils";
import { getRequestContext } from "../../../../core/common/request-context";

export const authDirective = (schema: GraphQLSchema) => {
  const directiveName = "auth";

  return mapSchema(schema, {
    [MapperKind.OBJECT_FIELD](field) {
      const authDirective = getDirective(schema, field, directiveName)?.[0];
      if (authDirective) {
        const { resolve } = field;

        field.resolve = async (_parent, args, context, info) => {
          const { user, authError } = getRequestContext();

          if (authError && !user) throw authError;

          context.user = user;

          return resolve!.call(this, _parent, args, context, info);
        };
      }
    }
  });
};
