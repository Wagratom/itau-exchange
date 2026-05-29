import "reflect-metadata";

import { User } from "../../../src/domain/entities/user.entities";
import { UserRepositoryImpl } from "../../../src/infra/repositories/user.repository";

// 🔥 mock padrão (igual Asset/Order/Position)
jest.mock("../../../src/infra/database/postgres", () => ({
  pool: {
    query: jest.fn(),
  },
}));

const { pool } = require("../../../src/infra/database/postgres");
const mockQuery = pool.query;

describe("UserRepositoryImpl", () => {
  let repository: UserRepositoryImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new UserRepositoryImpl();
  });

  // =========================
  // FIND BY ID
  // =========================
  it("should find user by id", async () => {
    mockQuery.mockResolvedValue({
      rows: [
        {
          id: "1",
          name: "Bankai",
        },
      ],
    });

    const result = await repository.findById("1");

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("FROM users"),
      ["1"],
    );

    expect(result).toEqual(
      expect.objectContaining({
        id: "1",
        name: "Bankai",
      }),
    );
  });

  // =========================
  // NOT FOUND
  // =========================
  it("should return null when user not found", async () => {
    mockQuery.mockResolvedValue({
      rows: [],
    });

    const result = await repository.findById("999");

    expect(result).toBeNull();
  });

  // =========================
  // SAVE
  // =========================
  it("should save user", async () => {
    const userMock = {
      id: "1",
      name: "Bankai",
    } as User;

    mockQuery.mockResolvedValue({});

    const result = await repository.save(userMock);

    expect(mockQuery).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO users"),
      ["1", "Bankai"],
    );

    expect(result).toBe(userMock);
  });
});
