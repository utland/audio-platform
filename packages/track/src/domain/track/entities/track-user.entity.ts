import { LocalEnity } from "../../common/domain-objects/local-entity.js";

export class TrackUser extends LocalEnity {
  constructor(
    public userId: string,
    public trackId: string
  ) {
    super();
  }
}
