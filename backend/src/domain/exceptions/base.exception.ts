import { logger } from "../../infra/logger/logger";

export class BaseExceptions extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    logger.warn(`${this.constructor.name} - ${message}`)
    this.name = this.constructor.name;
    this.status = status;
  }
}
