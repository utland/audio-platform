import type { Query } from "../../../common/interfaces/query.i";
import type { GetUserSubscriptionsQuery } from "./get-user-subscriptions.query";
import type { GetUserSubscriptionsDtoRes } from "./get-user-subscriptions.dto-res";
import type { IUserReadRepository } from "../../ports/user.read-repository.i";

export class GetUserSubscriptionsHandler implements Query {
  constructor(private readonly userReadRepo: IUserReadRepository) {}

  public async handle({ userId }: GetUserSubscriptionsQuery): Promise<GetUserSubscriptionsDtoRes> {
    const subs = await this.userReadRepo.getSubscriptions(userId);
    return subs;
  }
}
