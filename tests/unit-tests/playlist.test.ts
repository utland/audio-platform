import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundException } from "../../src/domain/common/domain-errors/not-found.exception.js";
import { Playlist } from "../../src/domain/playlist/entity/playlist.entity.js";
import { PlaylistFactory } from "../../src/domain/playlist/playlist.factory.js";
import type { IUserRepository } from "../../src/domain/user/user.repository.i.js";
import { BadRequestException } from "../../src/domain/common/domain-errors/bad-request.exception.js";

describe("Playlist & PlaylistFactory", () => {
  describe("Playlist entity", () => {
    it("creates playlist with default values", () => {
      const playlist = new Playlist("My Favorites", "user-1");

      expect(playlist.id).toBeDefined();
      expect(playlist.name).toBe("My Favorites");
      expect(playlist.ownerId).toBe("user-1");
      expect(playlist.isPublic).toBe(false);
      expect(playlist.imgUrl).toBeUndefined();
      expect(playlist.tracks).toEqual([]);
    });

    it("creates playlist with explicit isPublic and imgUrl", () => {
      const playlist = new Playlist("Public Mix", "user-1", true, "example.png");

      expect(playlist.isPublic).toBe(true);
      expect(playlist.imgUrl).toBe("example.png");
    });

    describe("addTrack", () => {
      it("adds new track to playlist", () => {
        const playlist = new Playlist("Mix", "user-1");

        playlist.addTrack("track-1");

        expect(playlist.tracks).toHaveLength(1);
        expect(playlist.tracks[0]?.trackId).toBe("track-1");
        expect(playlist.tracks[0]?.playlistId).toBe(playlist.id);
      });

      it("throws BadRequestException when adding duplicate track", () => {
        const playlist = new Playlist("Mix", "user-1");
        playlist.addTrack("track-1");

        expect(() => playlist.addTrack("track-1")).toThrow(BadRequestException);
        expect(() => playlist.addTrack("track-1")).toThrow("Track already exists in this playlist");
        expect(playlist.tracks).toHaveLength(1);
      });
    });

    describe("removeTrack", () => {
      it("removes existing track and keeps remaining tracks", () => {
        const playlist = new Playlist("Mix", "user-1");
        playlist.addTrack("track-1");
        playlist.addTrack("track-2");

        playlist.removeTrack("track-1");

        expect(playlist.tracks).toHaveLength(1);
        expect(playlist.tracks[0]?.trackId).toBe("track-2");
      });

      it("throws BadRequestException when removing track not in playlist", () => {
        const playlist = new Playlist("Mix", "user-1");

        expect(() => playlist.removeTrack("track-999")).toThrow(BadRequestException);
        expect(() => playlist.removeTrack("track-999")).toThrow("Track not found in this playlist");
      });

      it("throws BadRequestException when track is not found in non-empty playlist", () => {
        const playlist = new Playlist("Mix", "user-1");
        playlist.addTrack("track-1");

        expect(() => playlist.removeTrack("track-2")).toThrow(BadRequestException);
        expect(() => playlist.removeTrack("track-2")).toThrow("Track not found in this playlist");
      });
    });

    describe("toggleVisibility", () => {
      it("toggles visibility between false and true", () => {
        const playlist = new Playlist("Mix", "user-1");
        expect(playlist.isPublic).toBe(false);

        playlist.toggleVisibility();
        expect(playlist.isPublic).toBe(true);

        playlist.toggleVisibility();
        expect(playlist.isPublic).toBe(false);
      });
    });
  });

  describe("PlaylistFactory", () => {
    let userRepo: IUserRepository;

    beforeEach(() => {
      userRepo = {
        findById: vi.fn(),
        findByEmail: vi.fn(),
        findByLogin: vi.fn(),
        save: vi.fn(),
        delete: vi.fn()
      };
    });

    it("creates Playlist when owner exists", async () => {
      userRepo.findById = vi.fn().mockResolvedValue({ id: "user-1" });

      const factory = new PlaylistFactory(userRepo);

      const playlist = await factory.create({
        name: "Roadtrip",
        ownerId: "user-1",
        imgUrl: "road.png",
        isPublic: true
      });

      expect(userRepo.findById).toHaveBeenCalledWith("user-1");
      expect(playlist).toBeInstanceOf(Playlist);
      expect(playlist.name).toBe("Roadtrip");
      expect(playlist.ownerId).toBe("user-1");
      expect(playlist.imgUrl).toBe("road.png");
      expect(playlist.isPublic).toBe(true);
    });

    it("uses default isPublic=false when isPublic is undefined", async () => {
      userRepo.findById = vi.fn().mockResolvedValue({ id: "user-1" });
      const factory = new PlaylistFactory(userRepo);

      const playlist = await factory.create({
        name: "Private Draft",
        ownerId: "user-1",
        imgUrl: undefined,
        isPublic: undefined
      });

      expect(playlist.isPublic).toBe(false);
      expect(playlist.imgUrl).toBeUndefined();
    });

    it("throws NotFoundException when owner does not exist", async () => {
      userRepo.findById = vi.fn().mockResolvedValue(null);
      const factory = new PlaylistFactory(userRepo);

      const factoryArgs = {
        name: "Orphan Playlist",
        ownerId: "missing-user",
        imgUrl: undefined,
        isPublic: false
      };
      await expect(factory.create(factoryArgs)).rejects.toThrow(NotFoundException);
      await expect(factory.create(factoryArgs)).rejects.toThrow("User not found");
    });
  });
});
