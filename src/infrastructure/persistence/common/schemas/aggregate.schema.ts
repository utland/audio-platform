import { defineEntity, p } from "@mikro-orm/core";
import { AggregateRoot } from "../../../../domain/common/domain-objects/aggregate";

export const BaseAggregateSchema = defineEntity<AggregateRoot>({
  class: AggregateRoot,
  name: "AggregateRoot",
  abstract: true,
  properties: {
    id: p.string().primary(),
    createdAt: p.datetime(),
    updatedAt: p.datetime().onUpdate(() => new Date())
  }
});
