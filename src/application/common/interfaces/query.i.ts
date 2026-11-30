export interface Query {
    handle(...args: any[]): Promise<any>;
}