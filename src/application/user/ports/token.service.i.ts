export interface ITokenService {
  register(payload: any): Promise<string>;
  decrypt(token: string): Promise<any>;
}
