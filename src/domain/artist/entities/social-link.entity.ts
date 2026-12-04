import { LocalEnity } from "../../common/domain-objects/local-entity";
import type { Artist } from "./artist.entity";

export class SocialLink extends LocalEnity {
  constructor(
    public platform: string,
    public url: string,
    public artistId: string
  ) {
    super();
  }
}
