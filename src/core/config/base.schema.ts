import Type, { type Static } from "typebox";
import { envSchema } from "env-schema";

const baseSchrema = Type.Object({
  NODE_ENV: Type.Union(
    [Type.Literal("development"), Type.Literal("production"), Type.Literal("test")],
    { default: "development" }
  ),
  PORT: Type.Number({ default: 3000 }),
  HOST: Type.String({ default: "localhost" })
});

export type BaseSchema = Static<typeof baseSchrema>;

export const loadEnv = () => {
  const config = envSchema<BaseSchema>({
    schema: baseSchrema,
    dotenv: true,
    data: process.env
  });

  return config;
};
