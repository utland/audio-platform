import type { UserRole } from "../../../../domain/user/entities/user.entity";

export class UpdateUserRoleCommand {
  constructor(
    public userId: string,
    public role: UserRole
  ) {}
}
