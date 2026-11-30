import type { GetUserProfileDtoRes } from "../queries/get-user-profile/get-user-profile.dto-res.js";

export interface IUserReadRepository {
    getProfile(userId: string): Promise<GetUserProfileDtoRes | null>;
}