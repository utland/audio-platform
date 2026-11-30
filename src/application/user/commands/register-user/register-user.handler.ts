import { User } from "../../../../domain/user/user.entity.js";
import type { IUserRepository } from "../../../../domain/user/user.repository.i.js";
import type { Command } from "../../../common/interfaces/command.i.js";
import type { RegisterUserCommand } from "./register-user.command.js";


export class RegisterUserHandler implements Command {
    constructor(
        private readonly userRepo: IUserRepository,
    ) {}

    public async handle(dto: RegisterUserCommand): Promise<void> {
        const { login, email, password } = dto;

        const user = new User(email, login, password);
        await this.userRepo.save(user);
    }
}
