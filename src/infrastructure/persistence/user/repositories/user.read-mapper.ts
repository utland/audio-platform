import { GetUserProfileDtoRes } from "../../../../application/user/queries/get-user-profile/get-user-profile.dto-res";
import { GetUserSubscriptionsDtoRes } from "../../../../application/user/queries/get-user-subscriptions/get-user-subscriptions.dto-res";

export class UserReadMapper {
  static mapToGetUserProfile(user: any): GetUserProfileDtoRes {
    const dto = new GetUserProfileDtoRes();
    dto.id = user.id;
    dto.email = user.email;
    dto.login = user.login;
    dto.avatar = user.avatar;
    dto.role = user.role;
    dto.subscriptionsCount = 0;

    return dto;
  }

  static mapToGetUserSubscriptions(subscriptions: any[]): GetUserSubscriptionsDtoRes {
    return {
      artists: [],
      subscriptionsCount: 0
    };
  }
}
