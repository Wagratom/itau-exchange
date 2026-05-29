import { Order } from "../../entities/order.entities";

export type CreateOrderInput = {
  userId: string;
  symbol: string;
  type: "COMPRA" | "VENDA";
  quantity: number;
};

export interface OrderUseCase {
  create(input: CreateOrderInput): Promise<Order>;

  listByUser(userId: string): Promise<Order[]>;

  getById(orderId: string): Promise<Order>;

  cancel(orderId: string): Promise<void>;

  listByStatus(status: string): Promise<Order[]>;
}
