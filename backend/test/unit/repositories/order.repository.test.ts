import "reflect-metadata";

import { Order } from "../../../src/domain/entities/order.entities";
import { OrderRepositoryImpl } from "../../../src/infra/repositories/order.repository";

// 🔥 mock padrão (igual seu Asset test)
jest.mock("../../../src/infra/database/postgres", () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require("../../../src/infra/database/postgres");
const mockQuery = pool.query;

describe("OrderRepositoryImpl", () => {
  let repository: OrderRepositoryImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new OrderRepositoryImpl();
  });

  // =========================
  // FIND BY ID
  // =========================
  it("should return order by id", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          id: "1",
          user_id: "user-1",
          symbol: "ITUB3",
          type: "COMPRA",
          quantity: 10,
          price: 20,
          status: "PENDENTE",
          created_at: new Date(),
        },
      ],
    });

    const result = await repository.findById("1");

    expect(mockQuery).toHaveBeenCalledWith(
      "SELECT * FROM orders WHERE id = $1",
      ["1"],
    );

    expect(result).toBeInstanceOf(Order);
  });

  // =========================
  // NOT FOUND
  // =========================
  it("should return null when order not found", async () => {
    mockQuery.mockResolvedValue({
      rows: [],
    });

    const result = await repository.findById("1");

    expect(result).toBeNull();
  });

  // =========================
  // SAVE
  // =========================
  it("should save order", async () => {
    const orderMock = {
      id: "1",
      userId: "user-1",
      symbol: "ITUB3",
      type: "COMPRA",
      quantity: 10,
      price: 20,
      status: "PENDENTE",
      createdAt: new Date(),
    } as Order;

    mockQuery.mockResolvedValue({});

    const result = await repository.save(orderMock);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO orders"),
      [
        "1",
        "user-1",
        "ITUB3",
        "COMPRA",
        10,
        20,
        "PENDENTE",
        orderMock.createdAt,
      ],
    );

    expect(result).toBe(orderMock);
  });

  // =========================
  // CANCEL
  // =========================
  it("should cancel order", async () => {
    mockQuery.mockResolvedValue({});

    await repository.cancel("1");

    expect(mockQuery).toHaveBeenCalledWith(
      "UPDATE orders SET status = 'CANCELED' WHERE id = $1",
      ["1"],
    );
  });

  // =========================
  // LIST BY USER + STATUS
  // =========================
  it("should list orders by user and status", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          id: "1",
          user_id: "user-1",
          symbol: "ITUB3",
          type: "COMPRA",
          quantity: 10,
          price: 20,
          status: "PENDENTE",
          created_at: new Date(),
        },
      ],
    });

    const result = await repository.listByUserIdByStatus(
      "user-1",
      "PENDENTE",
    );

    expect(mockQuery).toHaveBeenCalledWith(
      "SELECT * FROM orders WHERE user_id = $1 AND status = $2",
      ["user-1", "PENDENTE"],
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(Order);
  });

  // =========================
  // LIST BY USER
  // =========================
  it("should list orders by user id", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          id: "1",
          user_id: "user-1",
          symbol: "ITUB3",
          type: "COMPRA",
          quantity: 10,
          price: 20,
          status: "PENDENTE",
          created_at: new Date(),
        },
      ],
    });

    const result = await repository.listByUserId("user-1");

    expect(mockQuery).toHaveBeenCalledWith(
      "SELECT * FROM orders WHERE user_id = $1",
      ["user-1"],
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(Order);
  });
});
