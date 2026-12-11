export type StatusCode = 400 | 401 | 403 | 404 | 406 | 409 | 500;

export class BaseDomainError extends Error {
  constructor(
    public readonly message: string,
    public readonly status: StatusCode,
    public readonly error: string = "Domain Error"
  ) {
    super(message);
  }
}
