import { BaseDomainError } from "../domain-objects/domain-error.js";

export class NotAcceptableException extends BaseDomainError {
  constructor(message: string) {
    super(message, 406, "NotAcceptableException");
  }
}
