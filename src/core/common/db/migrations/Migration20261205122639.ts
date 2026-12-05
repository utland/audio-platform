import { Migration } from "@mikro-orm/migrations";

export class Migration20261205122639 extends Migration {
  override name = "Migration20261205122639";

  override up(): void | Promise<void> {
    this.addSql(`create index "idx_artists_user_id" on "artists" ("user_id");`);
    this.addSql(`create index "idx_artists_name" on "artists" ("name");`);

    this.addSql(`create index "idx_tracks_title" on "tracks" ("title");`);

    this.addSql(`create index "idx_users_email" on "users" ("email");`);
    this.addSql(`create index "idx_users_login" on "users" ("login");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop index "idx_artists_user_id";`);
    this.addSql(`drop index "idx_artists_name";`);

    this.addSql(`drop index "idx_tracks_title";`);

    this.addSql(`drop index "idx_users_email";`);
    this.addSql(`drop index "idx_users_login";`);
  }
}
