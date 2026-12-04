export class CreateAlbumCommand {
  constructor(
    public title: string,
    public releaseYear: number,
    public userId: string,
    public coverUrl: string
  ) {}
}
