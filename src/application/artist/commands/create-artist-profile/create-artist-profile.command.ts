export class CreateArtistProfileCommand {
  constructor(
    public userId: string,
    public stageName: string,
    public bio: string = "",
    public photoUrl: string = ""
  ) {}
}
