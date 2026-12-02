import { NotFoundException } from "../../../../domain/common/domain-errors/not-found.exception.js";
import type { Query } from "../../../common/interfaces/query.i.js";
import type { IUserReadRepository } from "../../ports/user.read-repository.i.js";
import type { GetUserProfileDtoRes } from "./get-user-profile.dto-res.js";
import type { GetUserProfileQuery } from "./get-user-profile.query.js";

export class GetUserProfileHandler implements Query {
  constructor(private readonly userReadRepo: IUserReadRepository) {}

  public async handle(dto: GetUserProfileQuery): Promise<GetUserProfileDtoRes> {
    const user = await this.userReadRepo.getProfile(dto.userId);
    if (!user) throw new NotFoundException("User not found");

    return user;
  }
}
