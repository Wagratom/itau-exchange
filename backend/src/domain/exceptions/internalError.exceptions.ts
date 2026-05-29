import { logger } from "../../infra/logger/logger";
import { BaseExceptions } from "./base.exception";

export class InternalErrorException extends BaseExceptions {
  constructor(message: string) {
    logger.error(message)
    super("Internal Server Error", 500);
  }
}
