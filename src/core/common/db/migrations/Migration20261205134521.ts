import { Migration } from "@mikro-orm/migrations";

export class Migration20261205134521 extends Migration {
  override name = "Migration20261205134521";

  override up(): void | Promise<void> {
    this.addSql(
      `create table "albums" ("id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "release_date" date not null, "img_url" text null, "is_closed" boolean not null default true, "artist_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `create table "artists" ("id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "user_id" varchar(255) not null, "name" varchar(255) not null, "bio" varchar(255) not null, "photo_url" text not null, "verified" boolean not null default false, primary key ("id"));`
    );

    this.addSql(
      `create table "playlists" ("id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "name" varchar(255) not null, "is_public" boolean not null default false, "img_url" text not null, "owner_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `create table "playlist_track" ("id" varchar(255) not null, "track_id" varchar(255) not null, "playlist_id" varchar(255) not null, "date_added" date not null, primary key ("id"));`
    );

    this.addSql(
      `create table "social_link" ("id" varchar(255) not null, "platform" varchar(255) not null, "url" varchar(255) not null, "artist_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `create table "tracks" ("id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "title" varchar(255) not null, "duration" real not null, "views" real not null default 0, "audio_url" text not null, "album_id" varchar(255) not null, "artist_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `create table "track_user" ("id" varchar(255) not null, "track_id" varchar(255) not null, "user_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `create table "users" ("id" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, "email" varchar(255) not null, "login" varchar(255) not null, "password_hash" varchar(255) not null, "avatar" varchar(255) null, "role" text not null default 'LISTENER', primary key ("id"));`
    );
    this.addSql(`alter table "users" add constraint "users_email_unique" unique ("email");`);
    this.addSql(`alter table "users" add constraint "users_login_unique" unique ("login");`);

    this.addSql(
      `create table "user_artist" ("id" varchar(255) not null, "user_id" varchar(255) not null, "artist_id" varchar(255) not null, primary key ("id"));`
    );

    this.addSql(
      `alter table "users" add constraint "users_role_check" check ("role" in ('LISTENER', 'ADMIN', 'ARTIST'));`
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "albums" cascade;`);
    this.addSql(`drop table if exists "artists" cascade;`);
    this.addSql(`drop table if exists "playlists" cascade;`);
    this.addSql(`drop table if exists "playlist_track" cascade;`);
    this.addSql(`drop table if exists "social_link" cascade;`);
    this.addSql(`drop table if exists "tracks" cascade;`);
    this.addSql(`drop table if exists "track_user" cascade;`);
    this.addSql(`drop table if exists "users" cascade;`);
    this.addSql(`drop table if exists "user_artist" cascade;`);
  }
}
