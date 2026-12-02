export interface Command {
  handle(...args: any[]): Promise<void | string>;
}
