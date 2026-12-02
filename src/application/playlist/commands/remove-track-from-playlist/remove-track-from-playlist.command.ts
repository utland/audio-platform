export class RemoveTrackFromPlaylistCommand {
  constructor(
    public playlistId: string,
    public trackId: string,
    public ownerId: string
  ) {}
}
