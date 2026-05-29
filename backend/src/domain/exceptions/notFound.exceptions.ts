import { logger } from "../../infra/logger/logger";
import { BaseExceptions } from "./base.exception";

export class NotFoundException extends BaseExceptions {
  constructor(message: string) {
    super(message, 404);
  }
}
