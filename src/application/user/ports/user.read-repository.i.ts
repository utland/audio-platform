import type { GetUserProfileDtoRes } from "../queries/get-user-profile/get-user-profile.dto-res.js";
import type { GetUserSubscriptionsDtoRes } from "../queries/get-user-subscriptions/get-user-subscriptions.dto-res.js";

export interface IUserReadRepository {
  getProfile(userId: string): Promise<GetUserProfileDtoRes | null>;
  getSubscriptions(userId: string): Promise<GetUserSubscriptionsDtoRes>;
}
