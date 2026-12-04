import { defineEntity, p } from "@mikro-orm/core";
import { User, UserRole } from "../../../../domain/user/entities/user.entity";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";

export const UserSchema = defineEntity({
  class: User,
  name: "User",
  tableName: "users",
  extends: BaseAggregateSchema,
  properties: {
    email: p.string().unique(),
    login: p.string().unique(),
    passwordHash: p.string(),
    avatar: p.string().nullable(),
    role: p.enum(UserRole).default(UserRole.LISTENER)
  }
});
