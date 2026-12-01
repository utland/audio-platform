import type { DomainFactory } from "../common/interfaces/domain-factory.i";
import { User } from "./entities/user.entity";

type UserFactoryArgs = {
  email: string;
  login: string;
  passwordHash: string;
  avatar?: string;
};

export class UserFactory implements DomainFactory<User> {
  constructor() {}

  public async create(args: UserFactoryArgs): Promise<User> {
    const { email, login, passwordHash, avatar } = args;

    return new User(email, login, passwordHash, avatar);
  }
}
