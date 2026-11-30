import { LocalEnity } from "../common/domain-objects/local-entity.js";
import type { Artist } from "./artist.entity.js";

export class SocialLink extends LocalEnity {
    constructor(
        public platform: string,
        public url: string,
        public artist: Artist,
    ) {
        super();
    }
}
