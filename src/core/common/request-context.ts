import { AsyncLocalStorage } from "node:async_hooks";
import type { UserRole } from "../../domain/user/entities/user.entity";
import type { BaseDomainError } from "../../domain/common/domain-objects/domain-error";

export interface UserContext {
  id: string;
  role: UserRole;
}

export interface RequestContextStore {
  businessProcessId: string;
  user?: UserContext;
  authError?: BaseDomainError;
}

export const requestContextStorage = new AsyncLocalStorage<RequestContextStore>();

export function getRequestContext(): RequestContextStore {
  const store = requestContextStorage.getStore();
  if (!store) {
    throw new Error("Request context is not initialized");
  }

  return store;
}
