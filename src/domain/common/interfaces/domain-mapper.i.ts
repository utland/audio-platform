export interface DomainMapper<D, O> {
  toDomain(ormEntity: O): D;
  toOrm(domainEntity: D): O;
}
