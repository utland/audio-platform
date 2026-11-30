import { AggregateRoot } from "../common/domain-objects/aggregate.js";
import type { SocialLink } from "./social-link.entity.js";

export class Artist extends AggregateRoot {
    socialLinks: SocialLink[];

    constructor(
        public name: string,
        public bio: string,
        public photoUrl: string,
        public verified: boolean = false,
    ) {
        super();
        this.socialLinks = [];
    }
}
