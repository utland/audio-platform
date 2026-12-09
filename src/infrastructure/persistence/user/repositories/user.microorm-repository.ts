import { type EntityManager } from "@mikro-orm/postgresql";
import { User } from "../../../../domain/user/entities/user.entity";
import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i";
import { UserArtist } from "../../../../domain/user/entities/user-artist.entity";

export class MicroOrmUserRepository implements IUserRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<User | null> {
    const user = await this.em.findOne(User, { id });
    if (!user) return null;

    user.subscriptions = await this.em.find(UserArtist, { userId: user.id });

    return user;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.em.findOne(User, { email });
    if (!user) return null;

    user.subscriptions = await this.em.find(UserArtist, { userId: user.id });

    return user;
  }

  public async findByLogin(login: string): Promise<User | null> {
    const user = await this.em.findOne(User, { login });
    if (!user) return null;

    user.subscriptions = await this.em.find(UserArtist, { userId: user.id });

    return user;
  }

  public async save(user: User): Promise<void> {
    await this.em.nativeDelete(UserArtist, {
      userId: user.id,
      id: { $nin: user.subscriptions.map((s) => s.id) }
    });

    this.em.persist([user, ...user.subscriptions]);

    await this.em.flush();
  }

  public async delete(id: string): Promise<void> {
    const user = await this.findById(id);
    if (user) {
      this.em.remove(user);
      await this.em.flush();
    }
  }
}
