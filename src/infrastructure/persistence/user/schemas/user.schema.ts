import { Cascade, Collection, defineEntity, EntitySchema, p } from "@mikro-orm/core";
import { User, UserRole } from "../../../../domain/user/entities/user.entity";
import { BaseAggregateSchema } from "../../common/schemas/aggregate.schema";
import { UserArtistSchema } from "./user-artist.schema";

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
    role: p.enum(UserRole).default(UserRole.LISTENER),
    subscriptions: () => p.oneToMany(UserArtistSchema).mappedBy("user").cascade(Cascade.REMOVE)
  },
  hooks: {
    onLoad: [
      ({ entity }) => {
        if (entity.subscriptions instanceof Collection) {
          entity.subscriptions = entity.subscriptions.getItems();
        }
      }
    ]
  }
});
