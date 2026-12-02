export class TrackBriefInfoDto {
  title: string;
  views: number;
  trackId: string;
}

export class GetPlaylistTracksDtoRes {
  name: string;
  ownerId: string;
  isPublic: boolean;
  imgUrl?: string;
  tracks: TrackBriefInfoDto[];
}
