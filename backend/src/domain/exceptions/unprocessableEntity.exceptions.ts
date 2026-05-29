import { BaseExceptions } from "./base.exception";

export class unprocessableEntityException extends BaseExceptions {
  constructor(message: string) {
    super(message, 422);
  }
}
