import type { IUserReadRepository } from "../../../application/user/ports/user.read-repository.i.js";
import type { GetUserProfileDtoRes } from "../../../application/user/queries/get-user-profile/get-user-profile.dto-res.js";
import type { GetUserSubscriptionsDtoRes } from "../../../application/user/queries/get-user-subscriptions/get-user-subscriptions.dto-res.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryUserReadRepository implements IUserReadRepository {
  public async getProfile(userId: string): Promise<GetUserProfileDtoRes | null> {
    const user = InMemoryDbMock.users.find((item) => item.id === userId);
    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      login: user.login,
      role: user.role,
      ...(user.avatar ? { avatar: user.avatar } : {}),
      subscriptionsCount: user.subscriptions.length
    };
  }

  public async getSubscriptions(userId: string): Promise<GetUserSubscriptionsDtoRes> {
    const user = InMemoryDbMock.users.find((item) => item.id === userId);
    if (!user) return { artists: [], subscriptionsCount: 0 };

    const artists = user.subscriptions
      .map((subscription) => {
        const artist = InMemoryDbMock.artists.find((item) => item.id === subscription.artistId);
        if (!artist) return null;

        return {
          artistId: artist.id,
          name: artist.name,
          imgUrl: artist.photoUrl
        };
      })
      .filter((artist): artist is NonNullable<typeof artist> => artist !== null);

    return {
      artists,
      subscriptionsCount: artists.length
    };
  }
}
