
import type { IUserReadRepository } from "../../application/user/ports/user.read-repository.i.js";
import type { GetUserProfileDtoRes } from "../../application/user/queries/get-user-profile/get-user-profile.dto-res.js";

export class MicroOrmUserReadRepository implements IUserReadRepository {
    public async getProfile(userId: string): Promise<GetUserProfileDtoRes | null> {
        return null;
    }
}
