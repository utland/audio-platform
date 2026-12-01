import type { IUserReadRepository } from "../../application/user/ports/user.read-repository.i.js";
import type { GetUserProfileDtoRes } from "../../application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import { UserRole } from "../../domain/user/user.entity.js";

export class InMemoryUserReadRepository implements IUserReadRepository {
  public async getProfile(userId: string): Promise<GetUserProfileDtoRes | null> {
    return {
      id: userId,
      email: "user@example.com",
      login: "user",
      role: UserRole.LISTENER,
      subscriptionsCount: 0
    };
  }
}
