import { TSMigrationGenerator } from "@mikro-orm/migrations";

export class SchemaOnlyGenerator extends TSMigrationGenerator {
  override generateMigrationFile(
    className: string,
    diff: { up: string[]; down: string[] }
  ): string {
    const filter = (sqls: string[]) =>
      sqls.filter(
        (sql) =>
          !/^(create|drop)\s+(unique\s+)?index/i.test(sql.trim()) &&
          !sql.includes("mikro_orm_data_migrations")
      );

    return super.generateMigrationFile(className, {
      up: filter(diff.up),
      down: filter(diff.down)
    });
  }
}

export class DataIndexGenerator extends TSMigrationGenerator {
  private toConcurrentUp(sqls: string[]): string[] {
    return sqls
      .filter((sql) => /^create\s+(unique\s+)?index/i.test(sql.trim()))
      .map((sql) =>
        sql
          .replace(
            /^create\s+unique\s+index\s+/i,
            "CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS "
          )
          .replace(/^create\s+index\s+/i, "CREATE INDEX CONCURRENTLY IF NOT EXISTS ")
      );
  }

  private buildConcurrentDown(upSqls: string[]): string[] {
    return upSqls
      .filter((sql) => /^create\s+(unique\s+)?index/i.test(sql.trim()))
      .map((sql) => {
        const match = sql.match(/^create\s+(?:unique\s+)?index\s+("[^"]+"|\S+)/i);
        const indexName = match?.[1] ?? "";
        return `DROP INDEX CONCURRENTLY IF EXISTS ${indexName};`;
      });
  }

  override generateMigrationFile(
    className: string,
    diff: { up: string[]; down: string[] }
  ): string {
    const file = super.generateMigrationFile(className, {
      up: this.toConcurrentUp(diff.up),
      down: this.buildConcurrentDown(diff.up)
    });

    return file.replace(
      "extends Migration {",
      "extends Migration {\n  override isTransactional(): boolean {\n    return false;\n  }\n"
    );
  }
}
