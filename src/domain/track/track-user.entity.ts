import { LocalEnity } from "../common/domain-objects/local-entity.js";
import type { Track } from "./track.entity.js";

export class TrackUser extends LocalEnity {
    constructor(
        public userId: string,
        public track: Track
    ) {
        super();
    }
}