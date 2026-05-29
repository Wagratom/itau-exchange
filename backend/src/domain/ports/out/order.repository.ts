import { Order } from "../../entities/order.entities";

export interface OrderRepository {
  findById(orderId: string): Promise<Order | null>;
  save(order: Order): Promise<Order>;
  cancel(orderId: string): Promise<void>;
  listByUserId(userId: string): Promise<Order[]>;
  listByUserIdByStatus(userId: string, status: string): Promise<Order[]>;
}
