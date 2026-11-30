import { AggregateRoot } from "../common/domain-objects/aggregate.js";

export class Album extends AggregateRoot {
    constructor(
        public title: string,
        public releaseDate: Date,
        public artistId: string,
        public imgUrl: string,
        public isClosed: boolean = true,
    ) {
        super();
    }
}
