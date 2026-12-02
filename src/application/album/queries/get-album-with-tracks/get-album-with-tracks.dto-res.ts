export class TrackBriefInfo {
  title: string;
  views: number;
  trackId: string;
}

export class GetAlbumTracksDtoRes {
  title: string;
  releaseDate: Date;
  artistName: string;
  imageUrl: string;
  tracks: TrackBriefInfo[];
}
