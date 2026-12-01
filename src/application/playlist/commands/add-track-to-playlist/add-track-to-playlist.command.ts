export class AddTrackToPlaylistCommand {
  constructor(
    public playlistId: string,
    public trackId: string,
    public ownerId: string
  ) {}
}
