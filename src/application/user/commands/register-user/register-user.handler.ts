import type { UserFactory } from "../../../../domain/user/user.factory.js";
import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { RegisterUserCommand } from "./register-user.command.js";

export class RegisterUserHandler implements Command {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly userFactory: UserFactory
  ) {}

  public async handle(dto: RegisterUserCommand): Promise<string> {
    const { login, email, password } = dto;

    const user = await this.userFactory.create({ login, email, password });
    await this.userRepo.save(user);

    return user.id;
  }
}
