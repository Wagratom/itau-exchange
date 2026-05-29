import "reflect-metadata";

import { UserUseCaseImpl } from "../../../../src/application/useCase/user.usecase";
import { User } from "../../../../src/domain/entities/user.entities";
import { InternalErrorException } from "../../../../src/domain/exceptions/internalError.exceptions";
import { NotFoundException } from "../../../../src/domain/exceptions/notFound.exceptions";

// 🔥 FIX CRÍTICO: logger completo
jest.mock("../../../../src/infra/logger/logger", () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

// mocks de dependências
const mockUserRepository = {
  save: jest.fn(),
  findById: jest.fn(),
};

const mockPositionRepository = {
  listByUser: jest.fn(),
  findByUserBySymbol: jest.fn(),
};

describe("UserUseCaseImpl", () => {
  let useCase: UserUseCaseImpl;

  beforeEach(() => {
    jest.clearAllMocks();

    useCase = new UserUseCaseImpl(
      mockUserRepository as any,
      mockPositionRepository as any,
    );
  });

  // =========================
  // CREATE
  // =========================
  it("should create user", async () => {
    mockUserRepository.save.mockResolvedValue(undefined);

    const result = await useCase.create("Bankai");

    expect(mockUserRepository.save).toHaveBeenCalled();
    expect(result).toBeInstanceOf(User);
  });

  it("should throw InternalErrorException on create error", async () => {
    mockUserRepository.save.mockRejectedValue(new Error("db error"));

    await expect(useCase.create("Bankai")).rejects.toThrow(
      InternalErrorException,
    );
  });

  // =========================
  // GET BY ID
  // =========================
  it("should return user by id", async () => {
    const user = new User("Bankai");

    mockUserRepository.findById.mockResolvedValue(user);

    const result = await useCase.getById("123");

    expect(result).toBe(user);
  });

  it("should throw NotFoundException when user not found", async () => {
    mockUserRepository.findById.mockResolvedValue(null);

    await expect(useCase.getById("123")).rejects.toThrow(
      NotFoundException,
    );
  });

  it("should throw InternalErrorException on getById error", async () => {
    mockUserRepository.findById.mockRejectedValue(new Error("db error"));

    await expect(useCase.getById("123")).rejects.toThrow(
      InternalErrorException,
    );
  });

  // =========================
  // LIST POSITIONS
  // =========================
  it("should list user positions", async () => {
    mockPositionRepository.listByUser.mockResolvedValue([
      { userId: "1", symbol: "ITUB3" },
    ]);

    const result = await useCase.listPositions("1");

    expect(result).toHaveLength(1);
    expect(mockPositionRepository.listByUser).toHaveBeenCalledWith("1");
  });

  it("should throw InternalErrorException on listPositions error", async () => {
    mockPositionRepository.listByUser.mockRejectedValue(new Error("fail"));

    await expect(useCase.listPositions("1")).rejects.toThrow(
      InternalErrorException,
    );
  });

  // =========================
  // FIND BY USER BY SYMBOL
  // =========================
  it("should return position by user and symbol", async () => {
    mockPositionRepository.findByUserBySymbol.mockResolvedValue({
      userId: "1",
      symbol: "ITUB3",
    });

    const result = await useCase.findByUserBySymbol("1", "ITUB3");

    expect(result).toEqual({
      userId: "1",
      symbol: "ITUB3",
    });
  });

  it("should throw NotFoundException when position not found", async () => {
    mockPositionRepository.findByUserBySymbol.mockResolvedValue(null);

    await expect(
      useCase.findByUserBySymbol("1", "ITUB3"),
    ).rejects.toThrow(NotFoundException);
  });

  it("should throw InternalErrorException on findByUserBySymbol error", async () => {
    mockPositionRepository.findByUserBySymbol.mockRejectedValue(
      new Error("fail"),
    );

    await expect(
      useCase.findByUserBySymbol("1", "ITUB3"),
    ).rejects.toThrow(InternalErrorException);
  });
});
