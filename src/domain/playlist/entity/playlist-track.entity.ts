import { LocalEnity } from "../../common/domain-objects/local-entity";

export class PlaylistTrack extends LocalEnity {
  dateAdded: Date;

  constructor(
    public trackId: string,
    public playlistId: string
  ) {
    super();
    this.dateAdded = new Date();
  }
}
