export class PublishTrackCommand {
  constructor(
    public title: string,
    public durationSec: number,
    public audioUrl: string,
    public artistId: string,
    public albumId: string
  ) {}
}
