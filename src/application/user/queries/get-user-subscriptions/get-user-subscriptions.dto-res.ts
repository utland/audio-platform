export class ArtistBriefInfo {
  imgUrl: string;
  name: string;
  artistId: string;
}

export class GetUserSubscriptionsDtoRes {
  artists: ArtistBriefInfo[];
  subscriptionsCount: number;
}
