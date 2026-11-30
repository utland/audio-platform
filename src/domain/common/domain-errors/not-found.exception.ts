import { BaseDomainError } from "../domain-objects/domain-error";

export class NotFoundException extends BaseDomainError {
  constructor(message: string) {
    super(message, 404, "NotFoundException");
  }
}
