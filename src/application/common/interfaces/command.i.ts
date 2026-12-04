export interface Command {
  handle(...args: any[]): Promise<any>;
}
