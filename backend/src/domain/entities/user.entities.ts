import { randomUUID } from "node:crypto";

export class User {
  id: string;
  name: string;

  constructor(name: string) {
    this.id = randomUUID();
    this.name = name;
  }
}
