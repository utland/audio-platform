import { Migration } from "@mikro-orm/migrations";

export class Migration20261210102103 extends Migration {
  override name = "Migration20261210102103";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "playlist_tracks" ("id" varchar(255) not null, "track_id" varchar(255) not null, "playlist_id" varchar(255) not null, "date_added" date not null, primary key ("id"));`
    );

    this.addSql(`drop table if exists "playlist_track" cascade;`);

    this.addSql(`alter table "playlists" alter column "img_url" drop not null;`);
  }

  override down(): void | Promise<void> {
    this.addSql(
      `create table "playlist_track" ("id" varchar(255) not null, "track_id" varchar(255) not null, "playlist_id" varchar(255) not null, "date_added" date not null, primary key ("id"));`
    );

    this.addSql(`drop table if exists "playlist_tracks" cascade;`);

    this.addSql(`alter table "playlists" alter column "img_url" set not null;`);
  }
}
