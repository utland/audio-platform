export class UnsubscribeFromArtistCommand {
  constructor(
    public userId: string,
    public artistId: string
  ) {}
}
