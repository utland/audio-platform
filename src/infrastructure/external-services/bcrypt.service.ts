import type { IPasswordService } from "../../application/user/ports/password-hashing.service.i";
import { hash, compare } from "bcrypt";

export class BcryptService implements IPasswordService {
  private readonly saltRounds = 10;

  public async hash(password: string): Promise<string> {
    const hashed = await hash(password, this.saltRounds);
    return hashed;
  }

  public async compare(password: string, hashed: string): Promise<boolean> {
    const isMatch = await compare(password, hashed);
    return isMatch;
  }
}
