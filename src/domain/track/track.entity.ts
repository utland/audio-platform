import { AggregateRoot } from "../common/domain-objects/aggregate.js";
import type { TrackUser } from "./track-user.entity.js";

export class Track extends AggregateRoot {
    public likedTracks: TrackUser[] = [];

    constructor(
        public title: string,
        public duration: number,
        public views: number,
        public albumId: string,
        public artistId: string,
        public audioUrl: string,
    ) {
        super();
    }
}