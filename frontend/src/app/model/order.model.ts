export type Order = {
  id: string;
  symbol: string;
  type: 'COMPRA' | 'VENDA';
  price: number;
  quantity: number;
  status: string;
  createdAt: string;
};
