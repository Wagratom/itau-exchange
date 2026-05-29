import { Asset } from "../../../src/domain/entities/asset.entities";
import { AssetRepositoryImpl } from "../../../src/infra/repositories/asset.repository";

// 🔥 mock correto fora do jest.mock (importante!)
jest.mock("../../../src/infra/database/postgres", () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require("../../../src/infra/database/postgres");

const mockQuery = pool.query;

describe("AssetRepositoryImpl", () => {
  let repository: AssetRepositoryImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new AssetRepositoryImpl();
  });

  // =========================
  // SAVE
  // =========================
  it("should save asset (insert or update)", async () => {
    const asset = new Asset("ITUB3", "Itau", 20);

    mockQuery.mockResolvedValue({});

    const result = await repository.save(asset);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO assets"),
      ["ITUB3", "Itau", 20],
    );

    expect(result).toBe(asset);
  });

  // =========================
  // FIND BY SYMBOL - FOUND
  // =========================
  it("should find asset by symbol", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          symbol: "ITUB3",
          name: "Itau",
          price: 20.567,
        },
      ],
    });

    const result = await repository.findBySymbol("ITUB3");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("SELECT symbol, name, price"),
      ["ITUB3"],
    );

    expect(result).toEqual(
      expect.objectContaining({
        symbol: "ITUB3",
        name: "Itau",
        price: 20.567,
      }),
    );
  });

  // =========================
  // FIND BY SYMBOL - NOT FOUND
  // =========================
  it("should return null when asset not found", async () => {
    mockQuery.mockResolvedValue({
      rows: [],
    });

    const result = await repository.findBySymbol("XXXX");

    expect(result).toBeNull();
  });

  // =========================
  // FIND ALL
  // =========================
  it("should return all assets", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        { symbol: "ITUB3", name: "Itau", price: 10 },
        { symbol: "VALE3", name: "Vale", price: 30 },
      ],
    });

    const result = await repository.findAll();

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("SELECT symbol, name, price"),
    );

    expect(result).toHaveLength(2);
    expect(result[0]).toBeInstanceOf(Asset);
  });
});
