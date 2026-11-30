import type { UserRole } from "../../../../domain/user/user.entity.js";

export class GetUserProfileDtoRes {
    id: string;
    email: string;
    login: string;
    role: UserRole;
    avatar?: string;
    subscriptionsCount: number;
}
