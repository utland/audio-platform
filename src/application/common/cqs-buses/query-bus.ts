import type { Query } from "../interfaces/query.i.js";

export class QueryBus {
    private map = new Map<any, Query>();

    public register(query: any, handler: Query) {
        this.map.set(query, handler);
    }

    public async execute<T>(query: any): Promise<T> {
        const handler = this.map.get(query.constructor);
        if (!handler) throw new Error("This handler doesn't exist");

        const result = await handler.handle(query);
        return result;
    }
}