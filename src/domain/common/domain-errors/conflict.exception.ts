import { BaseDomainError } from "../domain-objects/domain-error";

export class ConflictException extends BaseDomainError {
  constructor(message: string) {
    super(message, 409, "ConflictException");
  }
}
