import { randomUUID } from "crypto";
import { BadRequestException } from "../exceptions/badRequest.exceptions";
import { UnavailableException } from "../exceptions/unavailable.exeption";

type OrderType = "COMPRA" | "VENDA";
type OrderStatus =
  | "PENDENTE"
  | "PROCESSANDO"
  | "EXECUTADA"
  | "REJEITADA"
  | "CANCELADA";

export class Order {
  public readonly id: string;
  public readonly userId: string;
  public readonly symbol: string;
  public readonly type: OrderType;
  public readonly quantity: number;
  public price: number;
  public status: OrderStatus;
  public readonly createdAt: Date;

  private constructor(
    id: string,
    userId: string,
    symbol: string,
    type: OrderType,
    quantity: number,
    price: number,
  ) {
    this.id = id;
    this.userId = userId;
    this.symbol = symbol;
    this.type = type;
    this.quantity = quantity;
    this.price = Number(price.toFixed(2));
    this.status = "PENDENTE";
    this.createdAt = new Date();
  }

  static create(input: {
    userId: string;
    symbol: string;
    type: string;
    quantity: number;
    price: number;
  }) {
    this.validateType(input.type);
    this.validateQuantity(input.quantity);
    this.validatePrice(input.price);

    return new Order(
      randomUUID(),
      input.userId,
      input.symbol,
      input.type as OrderType,
      input.quantity,
      input.price,
    );
  }

  static fromPersistence(input: {
    id: string;
    user_id: string;
    symbol: string;
    type: OrderType;
    quantity: number;
    price: number;
    status: OrderStatus;
    created_at: Date;
  }) {
    const order = Object.create(Order.prototype);
    order.id = input.id;
    order.userId = input.user_id;
    order.symbol = input.symbol;
    order.type = input.type;
    order.quantity = input.quantity;
    order.price = input.price;
    order.status = input.status;
    order.createdAt = input.created_at;

    return order;
  }

  private static validateType(type: string) {
    if (type !== "COMPRA" && type !== "VENDA") {
      throw new BadRequestException("Tipo de ordem invalido");
    }
  }

  private static validateQuantity(quantity: number) {
    if (!quantity || quantity <= 0) {
      throw new BadRequestException(
        `Quantidade inválida: deve ser maior que zero. Recebido: ${quantity}`,
      );
    }
  }

  private static validatePrice(price: number) {
    if (!price || price <= 0) {
      throw new BadRequestException(
        `Preço inválido: deve ser maior que zero. Recebido: ${price}`,
      );
    }
  }

  cancel() {
    if (this.status === "PROCESSANDO" || this.status === "EXECUTADA") {
      throw new Error("EXECUTADA or PROCESSANDO orders cannot be CANCELADA");
    }

    if (this.status !== "PENDENTE") {
      throw new Error("Only PENDENTE orders can be CANCELADA");
    }

    this.status = "CANCELADA";
  }

  startPROCESSANDO() {
    if (this.status !== "PENDENTE") {
      throw new Error("Only PENDENTE orders can be processed");
    }

    this.status = "PROCESSANDO";
  }

  execute() {
    if (this.status !== "PROCESSANDO") {
      throw new Error("Order must be PROCESSANDO to execute");
    }

    this.status = "EXECUTADA";
  }

  setPrice(price: number) {
    if (price < 0) {
      throw new UnavailableException(`Preço inválida: deve ser maior que zero. Recebido: ${price}`)
    }
    this.price = Number(price)
  }

  reject() {
    if (this.status !== "PROCESSANDO") {
      throw new Error("Only PROCESSANDO orders can be REJEITADA");
    }

    this.status = "REJEITADA";
  }
}
