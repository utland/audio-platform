import { BaseDomainError } from "../domain-objects/domain-error.js";

export class InternalServerErrorException extends BaseDomainError {
  constructor(message: string) {
    super(message, 500, "InternalServerErrorException");
  }
}
