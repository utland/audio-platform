import { BaseDomainError } from "../domain-objects/domain-error";

export class BadRequestException extends BaseDomainError {
  constructor(message: string) {
    super(message, 400, "BadRequestException");
  }
}
