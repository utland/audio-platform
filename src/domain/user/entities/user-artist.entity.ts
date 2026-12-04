import { LocalEnity } from "../../common/domain-objects/local-entity";
import type { User } from "./user.entity";

export class UserArtist extends LocalEnity {
  constructor(
    public artistId: string,
    public userId: string
  ) {
    super();
  }
}
