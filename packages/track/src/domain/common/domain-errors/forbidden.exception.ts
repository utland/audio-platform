import { BaseDomainError } from "../domain-objects/domain-error.js";

export class ForbiddenException extends BaseDomainError {
  constructor(message: string) {
    super(message, 403, "ForbiddenException");
  }
}
