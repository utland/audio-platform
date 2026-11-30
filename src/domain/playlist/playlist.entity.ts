import { AggregateRoot } from "../common/domain-objects/aggregate.js";
import { PlaylistTrack } from "./playlist-track.entity.js";

export class Playlist extends AggregateRoot {
    tracks: PlaylistTrack[];

    constructor(
        public name: string,
        public ownerId: string,
        public isPublic: boolean = false,
        public imgUrl?: string,
    ) {
        super();
        this.tracks = [];
    }
}
