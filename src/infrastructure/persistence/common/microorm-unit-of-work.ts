import { RequestContext, type MikroORM, type EntityManager } from "@mikro-orm/postgresql";
import type { UnitOfWorkPort } from "../../../domain/common/interfaces/unit-of-work.i";

export class MikroOrmUnitOfWork implements UnitOfWorkPort {
  constructor(private readonly orm: MikroORM<EntityManager>) {}

  async execute<T>(work: () => Promise<T>): Promise<T> {
    return this.orm.em.transactional((txEm) => RequestContext.create(txEm, work));
  }
}
