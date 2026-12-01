export class CreatePlaylistCommand {
  constructor(
    public title: string,
    public ownerId: string,
    public isPublic: boolean,
    public imgUrl: string
  ) {}
}
