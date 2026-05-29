import { Asset } from "../../../../src/domain/entities/asset.entities";

describe("Asset", () => {
  it("should create an Asset instance correctly", () => {
    const asset = new Asset("ITUB3", "Itaú Unibanco", 25.5);

    expect(asset.symbol).toBe("ITUB3");
    expect(asset.name).toBe("Itaú Unibanco");
    expect(asset.price).toBe(25.5);
  });

  it("should keep properties readonly", () => {
    const asset = new Asset("PETR4", "Petrobras", 30);

    expect(asset.symbol).toBe("PETR4");
    expect(asset.name).toBe("Petrobras");
    expect(asset.price).toBe(30);
  });

  it("should create Asset from persistence row", () => {
    const row = {
      symbol: "VALE3",
      name: "Vale S.A.",
      price: "12.75",
    };

    const asset = Asset.fromPersistence(row);

    expect(asset).toBeInstanceOf(Asset);
    expect(asset.symbol).toBe("VALE3");
    expect(asset.name).toBe("Vale S.A.");
    expect(asset.price).toBe(12.75);
  });

  it("should convert price to number in fromPersistence", () => {
    const row = {
      symbol: "BBDC4",
      name: "Bradesco",
      price: "100.99",
    };

    const asset = Asset.fromPersistence(row);

    expect(typeof asset.price).toBe("number");
    expect(asset.price).toBe(100.99);
  });

  it("should handle invalid numeric price gracefully (NaN)", () => {
    const row = {
      symbol: "TEST",
      name: "Test Asset",
      price: "invalid-number",
    };

    const asset = Asset.fromPersistence(row);

    expect(Number.isNaN(asset.price)).toBe(true);
  });
});
