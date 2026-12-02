import type { EntityManager } from "@mikro-orm/postgresql";
import type { GetUserSubscriptionsDtoRes } from "../../../../application/user/queries/get-user-subscriptions/get-user-subscriptions.dto-res";
import type { GetUserProfileDtoRes } from "../../../../application/user/queries/get-user-profile/get-user-profile.dto-res";
import type { IUserReadRepository } from "../../../../application/user/ports/user.read-repository.i";
import { UserReadMapper } from "./user.read-mapper";

export class MicroOrmUserReadRepository implements IUserReadRepository {
  constructor(private readonly em: EntityManager) {}

  public async getProfile(userId: string): Promise<GetUserProfileDtoRes | null> {
    const query = `
            SELECT 
              u.id,
              u.email,
              u.login,
              u.avatar,
              u.role,
              COUNT(ua.id)::int AS subscriptions_count
            FROM "users" u
            LEFT JOIN "user_artist" ua ON ua.user_id = u.id
            WHERE u.id = ?
            GROUP BY u.id
        `;

    const result = await this.em.getConnection().execute(query, [userId]);

    if (!result || result.length === 0) {
      return null;
    }

    const user = result[0] as any;

    return UserReadMapper.mapToGetUserProfile(user);
  }

  public async getSubscriptions(userId: string): Promise<GetUserSubscriptionsDtoRes> {
    const query = `
            SELECT 
                s.artist_id as "artistId",
                s.user_id as "userId"
            FROM subscription s
            WHERE s.user_id = $1
            ORDER BY s.artist_id ASC
        `;

    const subscriptions = await this.em.getConnection().execute(query, [userId]);

    return UserReadMapper.mapToGetUserSubscriptions(subscriptions);
  }
}
