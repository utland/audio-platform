import type { User } from "../../../domain/user/entities/user.entity.js";
import type { IUserRepository } from "../../../domain/user/ports/user.repository.i.js";
import { InMemoryDbMock } from "../db-mock.js";

export class InMemoryUserRepository implements IUserRepository {
  public async findById(id: string): Promise<User | null> {
    return InMemoryDbMock.users.find((user) => user.id === id) ?? null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    return InMemoryDbMock.users.find((user) => user.email === email) ?? null;
  }

  public async findByLogin(login: string): Promise<User | null> {
    return InMemoryDbMock.users.find((user) => user.login === login) ?? null;
  }

  public async save(user: User): Promise<void> {
    const index = InMemoryDbMock.users.findIndex((item) => item.id === user.id);
    if (index >= 0) {
      InMemoryDbMock.users[index] = user;
      return;
    }

    InMemoryDbMock.users.push(user);
  }

  public async delete(id: string): Promise<void> {
    const index = InMemoryDbMock.users.findIndex((user) => user.id === id);
    if (index >= 0) InMemoryDbMock.users.splice(index, 1);
  }
}
