import { AggregateRoot } from "../common/domain-objects/aggregate.js";
import { UserArtist } from "./user-artist.entity.js";

export enum UserRole {
    LISTENER = "LISTENER",
    ADMIN = "ADMIN",
    ARTIST = "ARTIST"
};

export class User extends AggregateRoot {
    public subscriptions: UserArtist[];
    public role: UserRole;

    constructor(
        public email: string,
        public login: string,
        public passwordHash: string,
        public avatar?: string,
    ) {
        super();

        this.subscriptions = [];
        this.role = UserRole.LISTENER;
    }
}
