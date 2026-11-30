import { randomUUID } from "node:crypto";

export class AggregateRoot {
    readonly id: string;
    readonly createdAt: Date;
    updatedAt: Date;

    constructor() {
        this.id = randomUUID();
        
        this.createdAt = new Date();
        this.updatedAt = new Date();
    }
}