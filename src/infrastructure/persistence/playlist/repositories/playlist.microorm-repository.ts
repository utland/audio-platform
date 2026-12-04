import { Collection, type EntityManager } from "@mikro-orm/postgresql";
import type { IPlaylistRepository } from "../../../../domain/playlist/playlist.repository.i";
import { Playlist } from "../../../../domain/playlist/entity/playlist.entity";
import { PlaylistTrack } from "../../../../domain/playlist/entity/playlist-track.entity";

export class MicroOrmPlaylistRepository implements IPlaylistRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<Playlist | null> {
    const playlist = await this.em.findOne(Playlist, { id });
    if (!playlist) return null;

    const tracks = await this.em.find(PlaylistTrack, { playlistId: playlist.id });
    playlist.tracks = tracks;

    return playlist;
  }

  public async save(playlist: Playlist): Promise<void> {
    await this.em.nativeDelete(PlaylistTrack, {
      playlistId: playlist.id,
      id: { $nin: playlist.tracks.map((t) => t.id) }
    });

    this.em.persist([playlist, ...playlist.tracks]);

    await this.em.flush();
  }

  public async delete(playlist: Playlist): Promise<void> {
    this.em.remove(playlist);
    await this.em.flush();
  }
}
