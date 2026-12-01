export class RegisterArtistCommand {
  constructor(
    public login: string,
    public email: string,
    public password: string,
    public stageName: string,
    public bio: string,
    public photoUrl: string
  ) {}
}
