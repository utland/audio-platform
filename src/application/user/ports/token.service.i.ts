export interface ITokenService {
  register(payload: any): string;
  decrypt(token: string): any;
}
