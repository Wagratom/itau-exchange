import { BaseExceptions } from "./base.exception";

export class UnavailableException extends BaseExceptions {
  constructor(message: string) {
    super(message, 503);
  }
}
