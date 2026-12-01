import { LocalEnity } from "../../common/domain-objects/local-entity";
import type { Track } from "./track.entity";

export class TrackUser extends LocalEnity {
  constructor(
    public userId: string,
    public track: Track
  ) {
    super();
  }
}
