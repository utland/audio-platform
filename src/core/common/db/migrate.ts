import "dotenv/config";
import { MikroORM } from "@mikro-orm/postgresql";
import { createOrmOptions } from "./orm.options.js";

const action = process.argv[2] ?? "up";

const postgresUrl = process.env.POSTGRES_URL;
if (!postgresUrl) {
  throw new Error("POSTGRES_URL is not defined");
}

const orm = await MikroORM.init(createOrmOptions(postgresUrl));

try {
  if (action === "create") {
    await orm.migrator.create();
  } else if (action === "up") {
    await orm.migrator.up();
  } else if (action === "down") {
    await orm.migrator.down();
  }
} finally {
  await orm.close(true);
}
