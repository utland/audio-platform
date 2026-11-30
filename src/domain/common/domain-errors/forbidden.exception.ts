import { BaseDomainError } from "../domain-objects/domain-error";

export class ForbiddenException extends BaseDomainError {
  constructor(message: string) {
    super(message, 403, "ForbiddenException");
  }
}
