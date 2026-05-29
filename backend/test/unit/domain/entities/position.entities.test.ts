import { Position } from "../../../../src/domain/entities/position.entities";

describe("Position Entity", () => {
  it("should create an empty position", () => {
    const position = Position.create("user-1", "ITUB3");

    expect(position.userId).toBe("user-1");
    expect(position.symbol).toBe("ITUB3");
    expect(position.getQuantity()).toBe(0);
    expect(position.getAvgPrice()).toBe(0);
  });

  it("should create position from persistence", () => {
    const position = Position.fromPersistence({
      user_id: "user-1",
      symbol: "VALE3",
      quantity: "10",
      avg_price: "20",
    });

    expect(position.userId).toBe("user-1");
    expect(position.symbol).toBe("VALE3");
    expect(position.getQuantity()).toBe(10);
    expect(position.getAvgPrice()).toBe(20);
  });

  it("should buy and update average price correctly", () => {
    const position = Position.create("user-1", "ITUB3");

    position.buy(10, 10); // custo 100
    position.buy(10, 20); // custo 200

    // (100 + 200) / 20 = 15
    expect(position.getQuantity()).toBe(10);
    expect(position.getAvgPrice()).toBe(15);
  });

  it("should throw if buy amount is <= 0", () => {
    const position = Position.create("user-1", "ITUB3");

    expect(() => position.buy(0, 10)).toThrow(
      "A quantidade deve ser maior que zero",
    );
  });

  it("should sell correctly", () => {
    const position = Position.create("user-1", "ITUB3");

    position.buy(10, 10);
    position.sell(5);

    expect(position.getQuantity()).toBe(10);
  });

  it("should throw if sell amount is <= 0", () => {
    const position = Position.create("user-1", "ITUB3");

    expect(() => position.sell(0)).toThrow(
      "A quantidade deve ser maior que zero",
    );
  });

  it("should throw if selling more than available quantity", () => {
    const position = Position.create("user-1", "ITUB3");

    position.buy(5, 10);

    expect(() => position.sell(10)).toThrow(
      "Posição insuficiente para realizar a operação",
    );
  });

  it("should calculate total invested correctly", () => {
    const position = Position.create("user-1", "ITUB3");

    position.buy(10, 10); // 100

    expect(position.getTotalInvested()).toBe(100);
  });

  it("should update avg price correctly with multiple buys", () => {
    const position = Position.create("user-1", "ITUB3");

    position.buy(10, 10); // 100
    position.buy(10, 30); // 300

    // (100 + 300) / 20 = 20
    expect(position.getAvgPrice()).toBe(20);
  });
});
