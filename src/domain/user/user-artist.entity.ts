import { LocalEnity } from "../common/domain-objects/local-entity.js";
import type { User } from "./user.entity.js";

export class UserArtist extends LocalEnity {
    constructor(
        public artistId: string,
        public user: User
    ) {
        super();
    }
}