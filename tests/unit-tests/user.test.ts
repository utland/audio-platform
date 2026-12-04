import { beforeEach, describe, expect, it, vi } from "vitest";
import { BadRequestException } from "../../src/domain/common/domain-errors/bad-request.exception.js";
import { User, UserRole } from "../../src/domain/user/entities/user.entity.js";
import { UserFactory } from "../../src/domain/user/user.factory.js";
import { IUserRepository } from "../../src/domain/user/user.repository.i.js";
import { IPasswordService } from "../../src/application/user/ports/password-hashing.service.i.js";
import { ConflictException } from "../../src/domain/common/domain-errors/conflict.exception.js";

describe("User & UserFactory", () => {
  describe("User entity", () => {
    it("creates user with default role LISTENER and empty subscriptions", () => {
      const user = new User("listener@example.com", "utland", "hashed_pass");

      expect(user.id).toBeDefined();
      expect(user.email).toBe("listener@example.com");
      expect(user.login).toBe("utland");
      expect(user.passwordHash).toBe("hashed_pass");
      expect(user.avatar).toBeUndefined();
      expect(user.role).toBe(UserRole.LISTENER);
      expect(user.subscriptions).toEqual([]);
    });

    it("creates user with optional avatar", () => {
      const user = new User("listener@example.com", "utland", "hashed_pass", "ava.png");

      expect(user.avatar).toBe("ava.png");
    });

    describe("checkEmail", () => {
      it("throws BadRequestException when email has neither '@' nor '.'", () => {
        expect(() => new User("invalidemail", "utland", "hashed_pass")).toThrow(
          BadRequestException
        );
        expect(() => new User("invalidemail", "utland", "hashed_pass")).toThrow(
          "Invalid email format"
        );
      });

      it("does not throw when email contains '@' without '.'", () => {
        expect(() => new User("user@localhost", "utland", "hashed_pass")).not.toThrow();
      });
    });

    describe("subscriptions (isSubsribed / subscribe / unsubscribe)", () => {
      it("subscribes to an artist and reports subscription status", () => {
        const user = new User("listener@example.com", "utland", "hashed_pass");
        expect(user.isSubsribed("artist-1")).toBe(false);

        user.subscribe("artist-1");

        expect(user.isSubsribed("artist-1")).toBe(true);
        expect(user.subscriptions).toHaveLength(1);
        expect(user.subscriptions[0]?.artistId).toBe("artist-1");
        expect(user.subscriptions[0]?.userId).toBe(user.id);
      });

      it("throws BadRequestException when subscribing to already subscribed artist", () => {
        const user = new User("listener@example.com", "utland", "hashed_pass");
        user.subscribe("artist-1");

        expect(() => user.subscribe("artist-1")).toThrow(BadRequestException);
        expect(() => user.subscribe("artist-1")).toThrow("Already subscribed to this artist");
        expect(user.subscriptions).toHaveLength(1);
      });

      it("unsubscribes from an artist and keeps other subscriptions", () => {
        const user = new User("listener@example.com", "utland", "hashed_pass");
        user.subscribe("artist-1");
        user.subscribe("artist-2");

        user.unsubscribe("artist-1");

        expect(user.isSubsribed("artist-1")).toBe(false);
        expect(user.isSubsribed("artist-2")).toBe(true);
        expect(user.subscriptions).toHaveLength(1);
      });

      it("throws BadRequestException when unsubscribing from non-subscribed artist", () => {
        const user = new User("listener@example.com", "utland", "hashed_pass");

        expect(() => user.unsubscribe("artist-999")).toThrow(BadRequestException);
        expect(() => user.unsubscribe("artist-999")).toThrow("Not subscribed to this artist");
      });
    });

    describe("state mutations", () => {
      it("updates password hash", () => {
        const user = new User("listener@example.com", "utland", "old_hash");

        user.changePassword("new_hash");

        expect(user.passwordHash).toBe("new_hash");
      });

      it("updates user role", () => {
        const user = new User("listener@example.com", "utland", "hashed_pass");

        user.setRole(UserRole.ARTIST);
        expect(user.role).toBe(UserRole.ARTIST);

        user.setRole(UserRole.ADMIN);
        expect(user.role).toBe(UserRole.ADMIN);
      });
    });
  });

  describe("UserFactory", () => {
    let userRepo: IUserRepository;
    let passwordService: IPasswordService;

    beforeEach(() => {
      userRepo = {
        findById: vi.fn(),
        findByEmail: vi.fn().mockResolvedValue(null),
        findByLogin: vi.fn().mockResolvedValue(null),
        save: vi.fn(),
        delete: vi.fn()
      };

      passwordService = {
        hash: vi.fn().mockResolvedValue("hashed_secret"),
        compare: vi.fn()
      };
    });

    it("creates a valid User instance with hashed password when email and login are free", async () => {
      const factory = new UserFactory(userRepo, passwordService);

      const user = await factory.create({
        email: "artist@example.com",
        login: "artist_login",
        password: "plain_password",
        avatar: "avatar.jpg"
      });

      expect(userRepo.findByEmail).toHaveBeenCalledWith("artist@example.com");
      expect(userRepo.findByLogin).toHaveBeenCalledWith("artist_login");
      expect(passwordService.hash).toHaveBeenCalledWith("plain_password");

      expect(user).toBeInstanceOf(User);
      expect(user.email).toBe("artist@example.com");
      expect(user.login).toBe("artist_login");
      expect(user.passwordHash).toBe("hashed_secret");
      expect(user.avatar).toBe("avatar.jpg");
      expect(user.role).toBe(UserRole.LISTENER);
    });

    it("throws ConflictException when email is already in use", async () => {
      userRepo.findByEmail = vi.fn().mockResolvedValue({ id: "existing-user" } as User);
      const factory = new UserFactory(userRepo, passwordService);

      const factoryArgs = {
        email: "taken@example.com",
        login: "new_login",
        password: "plain_password"
      };
      await expect(factory.create(factoryArgs)).rejects.toThrow(ConflictException);
      await expect(factory.create(factoryArgs)).rejects.toThrow("Email already in use");

      expect(userRepo.findByLogin).not.toHaveBeenCalled();
      expect(passwordService.hash).not.toHaveBeenCalled();
    });

    it("throws ConflictException when login is already in use", async () => {
      userRepo.findByLogin = vi.fn().mockResolvedValue({ id: "existing-user" } as User);
      const factory = new UserFactory(userRepo, passwordService);

      const factoryArgs = {
        email: "free@example.com",
        login: "taken_login",
        password: "plain_password"
      };
      await expect(factory.create(factoryArgs)).rejects.toThrow(ConflictException);
      await expect(factory.create(factoryArgs)).rejects.toThrow("Login already in use");

      expect(passwordService.hash).not.toHaveBeenCalled();
    });

    it("propagates BadRequestException when email format is invalid", async () => {
      passwordService.hash = vi.fn().mockResolvedValue("hashed_secret");
      const factory = new UserFactory(userRepo, passwordService);

      await expect(
        factory.create({
          email: "bad-email",
          login: "artist_login",
          password: "plain_password"
        })
      ).rejects.toThrow(BadRequestException);
    });
  });
});
