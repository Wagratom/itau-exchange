import { BaseExceptions } from "./base.exception";

export class BadRequestException extends BaseExceptions {
  constructor(message: string) {
    super(message, 400);
  }
}
