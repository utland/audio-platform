import type { Command } from "../interfaces/command.i.js";

export class CommandBus {
    private map = new Map<any, Command>();

    public register(command: any, handler: Command) {
        this.map.set(command, handler);
    }

    public async execute(command: any): Promise<void> {
        const handler = this.map.get(command.constructor);
        if (!handler) throw new Error("This handler doesn't exist");

        await handler.handle(command);
    }
}