export interface CreateOrderDTO {
  userId: string;
  symbol: string;
  type: "COMPRA" | "VENDA";
  quantity: number;
  price: number;
}

export interface FindOrdersByUserDTO {
  userId: string;
}

export interface FindOrderByIdDTO {
  orderId: string;
}

export interface CancelOrderDTO {
  orderId: string;
}
