import { MikroORM } from "@mikro-orm/core";
import { User, UserRole } from "../../src/domain/user/entities/user.entity";
import { Track } from "../../src/domain/track/entities/track.entity";
import { Artist } from "../../src/domain/artist/entities/artist.entity";
import { Album } from "../../src/domain/album/album.entity";

export class EntityBuild {
  constructor(private orm: MikroORM) {}

  public async createUser(login = "user_test", email = "test_email@com"): Promise<User> {
    const user = new User(email, login, "password");

    this.orm.em.persist(user);

    await this.orm.em.flush();

    return user;
  }

  public async createArtist(login: string): Promise<string> {
    const user = await this.orm.em.findOneOrFail(User, { login });
    user.role = UserRole.ARTIST;
    this.orm.em.persist(user);

    const artist = new Artist("artist_profile", "test", "url", false, user.id);
    this.orm.em.persist(artist);

    await this.orm.em.flush();

    return artist.id;
  }

  public async createTrack(): Promise<string> {
    const user = new User("artist_email@.com", "artist_test", "password");
    this.orm.em.persist(user);

    const artist = new Artist("artist_profile", "test", "url", false, user.id);
    this.orm.em.persist(artist);

    const album = new Album("album", new Date("2025-01-01"), artist.id, "url");
    this.orm.em.persist(album);

    const track = new Track("test_track", 200, 100, album.id, artist.id, "test_url");
    this.orm.em.persist(track);

    await this.orm.em.flush();

    return track.id;
  }

  public async createTracks(amount: number = 1): Promise<string[]> {
    const user = new User("artist_email@.com", "artist_test", "password");
    this.orm.em.persist(user);

    const artist = new Artist("artist_profile", "test", "url", false, user.id);
    this.orm.em.persist(artist);

    const album = new Album("album", new Date("2025-01-01"), artist.id, "url");
    this.orm.em.persist(album);

    const ids = [];

    for (let i = 0; i < amount; i++) {
      const track = new Track(`test_track_${i}`, 200, 100, album.id, artist.id, "test_url");
      this.orm.em.persist(track);
      ids.push(track.id);
    }

    await this.orm.em.flush();

    return ids;
  }
}
