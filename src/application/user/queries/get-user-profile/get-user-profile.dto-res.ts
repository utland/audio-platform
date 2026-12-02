import type { UserRole } from "../../../../domain/user/entities/user.entity";

export class GetUserProfileDtoRes {
  id: string;
  email: string;
  login: string;
  role: UserRole;
  avatar?: string;
  subscriptionsCount: number;
}
