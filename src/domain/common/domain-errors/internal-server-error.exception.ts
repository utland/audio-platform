import { BaseDomainError } from "../domain-objects/domain-error";

export class InternalServerErrorException extends BaseDomainError {
  constructor(message: string) {
    super(message, 500, "InternalServerErrorException");
  }
}
