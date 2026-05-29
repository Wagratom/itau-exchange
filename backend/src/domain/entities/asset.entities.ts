export class Asset {
  constructor(
    public readonly symbol: string,
    public readonly name: string,
    public readonly price: number,
  ) {}

  static fromPersistence(row: any): Asset {
    return new Asset(row.symbol, row.name, Number(row.price));
  }
}
