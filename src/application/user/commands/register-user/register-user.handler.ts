import { ConflictException } from "../../../../domain/common/domain-errors/conflict.exception.js";
import type { UserFactory } from "../../../../domain/user/user.factory.js";
import type { IUserRepository } from "../../../../domain/user/user.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { IPasswordService } from "../../ports/password-hashing.service.i.js";
import type { RegisterUserCommand } from "./register-user.command.js";

export class RegisterUserHandler implements Command {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passwordService: IPasswordService,
    private readonly userFactory: UserFactory
  ) {}

  public async handle(dto: RegisterUserCommand): Promise<string> {
    const { login, email, password } = dto;

    const userWithEmail = await this.userRepo.findByEmail(email);
    if (userWithEmail) throw new ConflictException("Email already in use");

    const userWithLogin = await this.userRepo.findByLogin(login);
    if (userWithLogin) throw new ConflictException("Login already in use");

    const hashed = await this.passwordService.hash(password);

    const user = await this.userFactory.create({ login, email, passwordHash: hashed });

    await this.userRepo.save(user);

    return user.id;
  }
}
