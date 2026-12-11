export { Track } from "./domain/track/entities/track.entity.js";
export { TrackUser } from "./domain/track/entities/track-user.entity.js";
export { type ITrackRepository } from "./domain/track/track.repository.i.js";
export { BaseDomainError } from "./domain/common/domain-objects/domain-error.js";

export type { ITrackReadRepository } from "./application/track/ports/track.read-repository.js";
export { PublishTrackCommand } from "./application/track/commands/publish-track/publish-track.command.js";
export { RecordTrackPlayCommand } from "./application/track/commands/record-track-play/record-track-play.command.js";
export { ListenTrackAudioQuery } from "./application/track/queries/listen-track-audio/listen-track-audio.query.js";
export { ListenTrackAudioDtoRes } from "./application/track/queries/listen-track-audio/listen-track-audio.dto-res.js";

export { createModule } from "./createModule.js";
