import { randomUUID } from "node:crypto";

export class LocalEnity {
    readonly id: string;

    constructor() {
        this.id = randomUUID();
    }
}