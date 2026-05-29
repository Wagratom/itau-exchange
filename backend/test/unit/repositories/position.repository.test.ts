import "reflect-metadata";

import { Position } from "../../../src/domain/entities/position.entities";
import { PositionRepositoryImpl } from "../../../src/infra/repositories/position.repository";
import { UnavailableException } from "../../../src/domain/exceptions/unavailable.exeption";

// 🔥 mock padrão igual Asset/Order
jest.mock("../../../src/infra/database/postgres", () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require("../../../src/infra/database/postgres");
const mockQuery = pool.query;

describe("PositionRepositoryImpl", () => {
  let repository: PositionRepositoryImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new PositionRepositoryImpl();
  });

  // =========================
  // FIND
  // =========================
  it("should find position", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          user_id: "user-1",
          symbol: "ITUB3",
          quantity: 10,
          avg_price: 20,
        },
      ],
    });

    const result = await repository.find("user-1", "ITUB3");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("FROM positions"),
      ["user-1", "ITUB3"],
    );

    expect(result).toBeInstanceOf(Position);
  });

  // =========================
  // FIND NOT FOUND
  // =========================
  it("should return null when position not found", async () => {
    mockQuery.mockResolvedValue({
      rows: [],
    });

    const result = await repository.find("user-1", "ITUB3");

    expect(result).toBeNull();
  });

  // =========================
  // LIST BY USER
  // =========================
  it("should list positions by user", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          user_id: "user-1",
          symbol: "ITUB3",
          quantity: 10,
          avg_price: 20,
        },
      ],
    });

    const result = await repository.listByUser("user-1");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("FROM positions"),
      ["user-1"],
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(Position);
  });

  // =========================
  // FIND BY USER + SYMBOL
  // =========================
  it("should find position by user and symbol", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          user_id: "user-1",
          symbol: "ITUB3",
          quantity: 10,
          avg_price: 20,
        },
      ],
    });

    const result = await repository.findByUserBySymbol("user-1", "ITUB3");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("FROM positions"),
      ["user-1", "ITUB3"],
    );

    expect(result).toBeInstanceOf(Position);
  });

  // =========================
  // SAVE
  // =========================
  it("should save position", async () => {
    const positionMock = {
      userId: "user-1",
      symbol: "ITUB3",
      getQuantity: () => 10,
      getAvgPrice: () => 20,
    } as any;

    mockQuery.mockResolvedValue({});

    await repository.save(positionMock);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO positions"),
      ["user-1", "ITUB3", 10, 20],
    );
  });

  // =========================
  // SELL SUCCESS
  // =========================
  it("should sell position", async () => {
    mockQuery.mockResolvedValue({
      rowCount: 1,
    });

    await repository.sell("user-1", "ITUB3", 5);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("UPDATE positions"),
      [5, "user-1", "ITUB3"],
    );
  });

  // =========================
  // SELL FAIL
  // =========================
  it("should throw when selling without quantity", async () => {
    mockQuery.mockResolvedValue({
      rowCount: 0,
    });

    await expect(
      repository.sell("user-1", "ITUB3", 999),
    ).rejects.toThrow(UnavailableException);
  });
});
