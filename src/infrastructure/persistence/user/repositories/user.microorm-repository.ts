import type { EntityManager } from "@mikro-orm/postgresql";
import { User } from "../../../../domain/user/entities/user.entity";
import type { IUserRepository } from "../../../../domain/user/user.repository.i";
import { populate } from "dotenv";

export class MicroOrmUserRepository implements IUserRepository {
  constructor(private readonly em: EntityManager) {}

  public async findById(id: string): Promise<User | null> {
    const user = await this.em.findOne(User, { id }, { populate: ["subscriptions"] });
    if (!user) return null;

    return user;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.em.findOne(User, { email }, { populate: ["subscriptions"] });
    if (!user) return null;

    return user;
  }

  public async findByLogin(login: string): Promise<User | null> {
    const user = await this.em.findOne(User, { login }, { populate: ["subscriptions"] });
    if (!user) return null;

    return user;
  }

  public async save(user: User): Promise<void> {
    this.em.persist(user);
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
