import type { Album } from "../../domain/album/album.entity.js";
import type { Artist } from "../../domain/artist/entities/artist.entity.js";
import type { Playlist } from "../../domain/playlist/entity/playlist.entity.js";
import type { Track } from "../../domain/track/entities/track.entity.js";
import type { User } from "../../domain/user/entities/user.entity.js";

export const InMemoryDbMock: {
  users: User[];
  playlists: Playlist[];
  albums: Album[];
  tracks: Track[];
  artists: Artist[];
} = {
  users: [],
  playlists: [],
  albums: [],
  tracks: [],
  artists: []
};
