import type { Command } from "../interfaces/command.i.js";

export class CommandBus {
  private map = new Map<any, Command>();

  public register(command: any, handler: Command) {
    this.map.set(command, handler);
  }

  public async execute(command: any): Promise<any> {
    const handler = this.map.get(command.constructor);
    if (!handler) throw new Error("This handler doesn't exist");

    return await handler.handle(command);
  }
}
