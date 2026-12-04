export class PublishTrackCommand {
  constructor(
    public title: string,
    public durationSec: number,
    public audioUrl: string,
    public albumId: string
  ) {}
}
