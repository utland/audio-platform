import type { Playlist } from "../../../domain/playlist/entity/playlist.entity.js";
import type { IPlaylistRepository } from "../../../domain/playlist/playlist.repository.i.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryPlaylistRepository implements IPlaylistRepository {
  public async findById(id: string): Promise<Playlist | null> {
    return InMemoryDbMock.playlists.find((playlist) => playlist.id === id) ?? null;
  }

  public async save(playlist: Playlist): Promise<void> {
    const index = InMemoryDbMock.playlists.findIndex((item) => item.id === playlist.id);
    if (index >= 0) {
      InMemoryDbMock.playlists[index] = playlist;
      return;
    }

    InMemoryDbMock.playlists.push(playlist);
  }

  public async delete(playlist: Playlist): Promise<void> {
    const index = InMemoryDbMock.playlists.findIndex((item) => item.id === playlist.id);
    if (index >= 0) InMemoryDbMock.playlists.splice(index, 1);
  }
}
