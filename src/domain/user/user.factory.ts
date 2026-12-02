import type { IPasswordService } from "../../application/user/ports/password-hashing.service.i";
import { ConflictException } from "../common/domain-errors/conflict.exception";
import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { User } from "./entities/user.entity";
import type { IUserRepository } from "./user.repository.i";

type UserFactoryArgs = {
  email: string;
  login: string;
  password: string;
  avatar?: string;
};

export class UserFactory implements DomainFactory<User> {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService
  ) {}

  public async create(args: UserFactoryArgs): Promise<User> {
    const { email, login, password, avatar } = args;

    const userWithEmail = await this.userRepo.findByEmail(email);
    if (userWithEmail) throw new ConflictException("Email already in use");

    const userWithLogin = await this.userRepo.findByLogin(login);
    if (userWithLogin) throw new ConflictException("Login already in use");

    const hashed = await this.passwordService.hash(password);

    return new User(email, login, hashed, avatar);
  }
}
