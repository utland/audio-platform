import { PublishTrackHandler } from "./application/track/commands/publish-track/publish-track.handler.js";
import { RecordTrackPlayHandler } from "./application/track/commands/record-track-play/record-track-play.handler.js";
import { ITrackReadRepository } from "./application/track/ports/track.read-repository.js";
import { ListenTrackAudioHandler } from "./application/track/queries/listen-track-audio/listen-track-audio.handler.js";
import { IAlbumRepository } from "./domain/common/interfaces/album.repository.i.js";
import { TrackFactory } from "./domain/track/track.factory.js";
import { ITrackRepository } from "./domain/track/track.repository.i.js";

export interface TrackModuleDeps {
  trackRepo: ITrackRepository;
  trackReadRepo: ITrackReadRepository;
  albumRepo: IAlbumRepository;
}

export const createModule = (deps: TrackModuleDeps) => {
  const { trackRepo, trackReadRepo, albumRepo } = deps;

  return {
    publishHandler: new PublishTrackHandler(trackRepo, new TrackFactory(albumRepo)),
    recordPlayHandler: new RecordTrackPlayHandler(trackRepo),
    listenAudioHandler: new ListenTrackAudioHandler(trackReadRepo)
  };
};
