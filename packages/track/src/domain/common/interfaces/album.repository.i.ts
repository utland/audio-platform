interface AlbumOwnershiDto {
  artistId: string;
  id: string;
}

export interface IAlbumRepository {
  findById(id: string): Promise<AlbumOwnershiDto | null>;
}
