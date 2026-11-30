export class RegisterUserCommand {
    constructor(
        public email: string,
        public login: string,
        public password: string
    ) {}
}
