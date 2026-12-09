import { BadRequestException } from "../../../../domain/common/domain-errors/bad-request.exception";
import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception";
import type { IUserRepository } from "../../../../domain/user/ports/user.repository.i";
import type { Query } from "../../../common/interfaces/query.i";
import type { IPasswordService } from "../../../../domain/user/ports/password-hashing.service.i";
import type { ITokenService } from "../../ports/token.service.i";
import type { LoginUserQuery } from "./login-user.query";
import type { LoginUserDtoRes } from "./login-user.dto-res";

export class LoginUserHandler implements Query {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly passService: IPasswordService,
    private readonly tokenService: ITokenService
  ) {}

  public async handle({ login, password }: LoginUserQuery): Promise<LoginUserDtoRes> {
    const user = await this.userRepo.findByLogin(login);
    if (!user) throw new NotFoundException("User not found");

    const isPasswordValid = await this.passService.compare(password, user.passwordHash);
    if (!isPasswordValid) throw new BadRequestException("Invalid password");

    const token = await this.tokenService.register({ id: user.id, role: user.role });
    return { accessToken: token };
  }
}
