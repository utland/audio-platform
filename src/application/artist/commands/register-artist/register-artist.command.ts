export class RegisterArtistCommand {
  constructor(
    public login: string,
    public stageName: string,
    public bio: string,
    public photoUrl: string
  ) {}
}
