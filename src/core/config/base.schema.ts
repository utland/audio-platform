import Type, { type Static } from "typebox";
import { envSchema } from "env-schema";

const databaseSchema = Type.Object({
  POSTGRES_URL: Type.String()
});

const serverSchema = Type.Object({
  NODE_ENV: Type.Union(
    [Type.Literal("development"), Type.Literal("production"), Type.Literal("test")],
    { default: "development" }
  ),
  PORT: Type.Number({ default: 3000 }),
  HOST: Type.String({ default: "localhost" })
});

const baseSchema = Type.Object({
  ...databaseSchema.properties,
  ...serverSchema.properties,
  GIT_SHA: Type.Optional(Type.String({ default: "dev" }))
});

export type DatabaseSchema = Static<typeof databaseSchema>;
export type ServerSchema = Static<typeof serverSchema>;
export type BaseSchema = Static<typeof baseSchema>;

export const loadEnv = () => {
  const config = envSchema<BaseSchema>({
    schema: baseSchema,
    dotenv: true,
    data: process.env
  });

  return config;
};
