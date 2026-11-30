import { LocalEnity } from "../common/domain-objects/local-entity.js";
import type { Playlist } from "./playlist.entity.js";

export class PlaylistTrack extends LocalEnity {
    dateAdded: Date;

    constructor (
        public trackId: string,
        public playlist: Playlist,
    ) {
        super();
        this.dateAdded = new Date();
    }
}