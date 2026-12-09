import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i";
import type { Command } from "../../../common/interfaces/command.i";
import type { UpdateUserRoleCommand } from "./update-user-role.command";

export class UpdateUserRoleHandler implements Command {
  constructor(private readonly userRepo: IUserRepository) {}

  public async handle(dto: UpdateUserRoleCommand): Promise<void> {
    const { userId, role } = dto;

    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundException("User not found");

    user.setRole(role);
    await this.userRepo.save(user);
  }
}
