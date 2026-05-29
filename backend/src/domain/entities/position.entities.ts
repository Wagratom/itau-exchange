import { logger } from "../../infra/logger/logger";
import { unprocessableEntityException } from "../exceptions/unprocessableEntity.exceptions";

export class Position {
  private constructor(
    public readonly userId: string,
    public readonly symbol: string,
    private quantity: number,
    private avgPrice: number
  ) { }

  static create(userId: string, symbol: string) {
    return new Position(userId, symbol, 0, 0);
  }

  static fromPersistence(input: {
    user_id: string;
    symbol: string;
    quantity: number | string;
    avg_price: number | string;
  }) {
    return new Position(
      input.user_id,
      input.symbol,
      Number(input.quantity),
      Number(input.avg_price)
    );
  }

  buy(amount: number, price: number) {
    amount = Number(amount);
    price = Number(price);

    if (amount <= 0) {
      throw new unprocessableEntityException(
        "A quantidade deve ser maior que zero"
      );
    }

    const currentQty = this.quantity;
    const currentAvg = this.avgPrice;

    const newQty = currentQty + amount;

    const newAvg =(currentQty * currentAvg + amount * price) / newQty;

    this.quantity = amount;
    this.avgPrice = newAvg;
  }

  sell(amount: number) {
    amount = Number(amount);

    logger.info(`amount ${amount} - this.quantity ${this.quantity}`)
    if (amount <= 0) {
      throw new unprocessableEntityException(
        "A quantidade deve ser maior que zero"
      );
    }

    if (this.quantity < amount) {
      throw new unprocessableEntityException(
        "Posição insuficiente para realizar a operação"
      );
    }
  }

  getQuantity() {
    return this.quantity;
  }

  getAvgPrice() {
    return this.avgPrice;
  }

  getTotalInvested() {
    return this.quantity * this.avgPrice;
  }
}
