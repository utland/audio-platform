import { Migration } from "@mikro-orm/migrations";

export class Migration20261205134701 extends Migration {
  override isTransactional(): boolean {
    return false;
  }

  override name = "Migration20261205134701";

  override up(): void | Promise<void> {
    this.addSql(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_artists_user_id" on "artists" ("user_id");`
    );
    this.addSql(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_artists_name" on "artists" ("name");`
    );
    this.addSql(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_tracks_title" on "tracks" ("title");`
    );
    this.addSql(`CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_users_email" on "users" ("email");`);
    this.addSql(`CREATE INDEX CONCURRENTLY IF NOT EXISTS "idx_users_login" on "users" ("login");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`DROP INDEX CONCURRENTLY IF EXISTS "idx_artists_user_id";`);
    this.addSql(`DROP INDEX CONCURRENTLY IF EXISTS "idx_artists_name";`);
    this.addSql(`DROP INDEX CONCURRENTLY IF EXISTS "idx_tracks_title";`);
    this.addSql(`DROP INDEX CONCURRENTLY IF EXISTS "idx_users_email";`);
    this.addSql(`DROP INDEX CONCURRENTLY IF EXISTS "idx_users_login";`);
  }
}
