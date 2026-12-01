import { defineEntity, p } from "@mikro-orm/core";
import { LocalEnity } from "../../../../domain/common/domain-objects/local-entity";

export const BaseLocalEntitySchema = defineEntity<LocalEnity>({
  class: LocalEnity,
  name: "BaseLocalEntityClass",
  abstract: true,
  properties: {
    id: p.string().primary()
  }
});
