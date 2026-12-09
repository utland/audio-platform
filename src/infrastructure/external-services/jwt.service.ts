import type { ITokenService } from "../../application/user/ports/token.service.i";
import jwt from "jsonwebtoken";
import { getRequestContext } from "../../core/config/request-context";

export class JwtService implements ITokenService {
  public async register(payload: any): Promise<string> {
    const jwtConfig = getRequestContext().config;

    const token = await jwt.sign(payload, jwtConfig.JWT_SECRET, {
      expiresIn: jwtConfig.JWT_EXPIRES_IN as any
    });
    return token;
  }

  public async decrypt(token: string): Promise<any> {
    const jwtConfig = getRequestContext().config;

    const payload = await jwt.verify(token, jwtConfig.JWT_SECRET);
    return payload;
  }
}
