import { BaseDomainError } from "../domain-objects/domain-error.js";

export class UnauthorizedException extends BaseDomainError {
  constructor(message: string) {
    super(message, 401, "UnauthorizedException");
  }
}
