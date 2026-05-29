import { Order } from "../../../../src/domain/entities/order.entities";

describe("Order Entity", () => {
  const baseInput = {
    userId: "user-1",
    symbol: "ITUB3",
    type: "COMPRA",
    quantity: 10,
    price: 25.5,
  };

  it("should create an order successfully", () => {
    const order = Order.create(baseInput);

    expect(order.id).toBeDefined();
    expect(order.userId).toBe("user-1");
    expect(order.symbol).toBe("ITUB3");
    expect(order.type).toBe("COMPRA");
    expect(order.quantity).toBe(10);
    expect(order.price).toBe(25.5);
    expect(order.status).toBe("PENDENTE");
    expect(order.createdAt).toBeInstanceOf(Date);
  });

  it("should throw if type is invalid", () => {
    expect(() =>
      Order.create({
        ...baseInput,
        type: "INVALIDO" as any,
      }),
    ).toThrow("Tipo de ordem invalido");
  });

  it("should throw if quantity is <= 0", () => {
    expect(() =>
      Order.create({
        ...baseInput,
        quantity: 0,
      }),
    ).toThrow(/Quantidade inválida/);
  });

  it("should throw if price is <= 0", () => {
    expect(() =>
      Order.create({
        ...baseInput,
        price: 0,
      }),
    ).toThrow(/Preço inválido/);
  });

  it("should start processing order", () => {
    const order = Order.create(baseInput);

    order.startPROCESSANDO();

    expect(order.status).toBe("PROCESSANDO");
  });

  it("should execute order only if PROCESSANDO", () => {
    const order = Order.create(baseInput);

    order.startPROCESSANDO();
    order.execute();

    expect(order.status).toBe("EXECUTADA");
  });

  it("should not execute if not PROCESSANDO", () => {
    const order = Order.create(baseInput);

    expect(() => order.execute()).toThrow(
      "Order must be PROCESSANDO to execute",
    );
  });

  it("should cancel only PENDENTE order", () => {
    const order = Order.create(baseInput);

    order.cancel();

    expect(order.status).toBe("CANCELADA");
  });

  it("should not cancel PROCESSANDO order", () => {
    const order = Order.create(baseInput);

    order.startPROCESSANDO();

    expect(() => order.cancel()).toThrow(
      "EXECUTADA or PROCESSANDO orders cannot be CANCELADA",
    );
  });

  it("should reject only PROCESSANDO order", () => {
    const order = Order.create(baseInput);

    order.startPROCESSANDO();
    order.reject();

    expect(order.status).toBe("REJEITADA");
  });

  it("should not reject if not PROCESSANDO", () => {
    const order = Order.create(baseInput);

    expect(() => order.reject()).toThrow(
      "Only PROCESSANDO orders can be REJEITADA",
    );
  });

  it("should update price correctly", () => {
    const order = Order.create(baseInput);

    order.setPrice(30.99);

    expect(order.price).toBe(30.99);
  });

  it("should not allow negative price", () => {
    const order = Order.create(baseInput);

    expect(() => order.setPrice(-10)).toThrow();
  });
});
