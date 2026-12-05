import "dotenv/config";
import { MikroORM } from "@mikro-orm/postgresql";
import { createOrmOptions, type MigrationMode } from "./orm.options.js";

const isData = process.argv.includes("--data");
const mode: MigrationMode = isData ? "data" : "schema";
const action = process.argv.find((arg) => ["create", "up", "down"].includes(arg)) ?? "up";

const postgresUrl = process.env.POSTGRES_URL;
if (!postgresUrl) {
  throw new Error("POSTGRES_URL is not defined");
}

const orm = await MikroORM.init(createOrmOptions(postgresUrl, mode));

try {
  if (action === "create") {
    const pending = await orm.migrator.getPending();
    if (pending.length > 0) {
      console.log(
        `No changes created: apply pending migrations first (${pending.map((m) => m.name).join(", ")}).`
      );
    } else {
      const rawSql = await orm.schema.getUpdateSchemaSQL({ wrap: false });
      const statements = rawSql
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);

      const relevant = isData
        ? statements.filter((s) => /^(create|drop)\s+index/i.test(s))
        : statements.filter(
            (s) => !/^(create|drop)\s+index/i.test(s) && !s.includes("mikro_orm_data_migrations")
          );

      if (relevant.length === 0) {
        console.log(`No ${mode} changes required.`);
      } else {
        await orm.migrator.create(undefined, false);
      }
    }
  } else if (action === "up") {
    await orm.migrator.up();
  } else if (action === "down") {
    await orm.migrator.down();
  }
} finally {
  await orm.close(true);
}
