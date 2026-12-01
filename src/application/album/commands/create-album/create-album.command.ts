export class CreateAlbumCommand {
  constructor(
    public title: string,
    public releaseYear: number,
    public artistId: string,
    public coverUrl: string
  ) {}
}
