import type { User } from "../../domain/user/user.entity.js";
import type { IUserRepository } from "../../domain/user/user.repository.i.js";


export class MicroOrmUserRepository implements IUserRepository {
    public async findById(id: string): Promise<User | null> {
        return null;
    }

    public async findByEmail(email: string): Promise<User | null> {
        return null;
    }

    public async findByLogin(login: string): Promise<User | null> {
        return null;
    }

    public async save(user: User): Promise<void> {}

    public async delete(id: string): Promise<void> {}
}
