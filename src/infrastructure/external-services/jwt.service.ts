import type { ITokenService } from "../../application/user/ports/token.service.i";
import jwt from "jsonwebtoken";

export class JwtService implements ITokenService {
  public async register(payload: any): Promise<string> {
    const token = await jwt.sign(payload, "secret", { expiresIn: "1h" });
    return token;
  }

  public async decrypt(token: string): Promise<any> {
    const payload = await jwt.verify(token, "secret");
    return payload;
  }
}
