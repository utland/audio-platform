import { AsyncLocalStorage } from "node:async_hooks";
import type { UserRole } from "../../domain/user/entities/user.entity";
import type { UnauthorizedException } from "../../domain/common/domain-errors/unauthorized.exception";
import type { BaseSchema } from "./base.schema";

export interface UserContext {
  id: string;
  role: UserRole;
}

export interface RequestContextStore {
  businessProcessId: string;
  user?: UserContext;
  authError?: UnauthorizedException;
  config: BaseSchema;
}

export const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

export function getRequestContext(): RequestContextStore {
  const store = requestContextStorage.getStore();
  if (!store) {
    throw new Error("Request context is not initialized");
  }

  return store;
}
