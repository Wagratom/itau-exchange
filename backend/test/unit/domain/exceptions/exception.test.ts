import { BaseExceptions } from "../../../../src/domain/exceptions/base.exception";
import { BadRequestException } from "../../../../src/domain/exceptions/badRequest.exceptions";
import { InternalErrorException } from "../../../../src/domain/exceptions/internalError.exceptions";
import { NotFoundException } from "../../../../src/domain/exceptions/notFound.exceptions";
import { UnavailableException } from "../../../../src/domain/exceptions/unavailable.exeption";
import { unprocessableEntityException } from "../../../../src/domain/exceptions/unprocessableEntity.exceptions";

describe("Exceptions", () => {
  it("should create BaseExceptions correctly", () => {
    const error = new BaseExceptions("base error", 999);

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe("base error");
    expect(error.status).toBe(999);
    expect(error.name).toBe("BaseExceptions");
  });

  it("should create BadRequestException", () => {
    const error = new BadRequestException("bad request");

    expect(error).toBeInstanceOf(BadRequestException);
    expect(error).toBeInstanceOf(BaseExceptions);
    expect(error.message).toBe("bad request");
    expect(error.status).toBe(400);
    expect(error.name).toBe("BadRequestException");
  });

  it("should create NotFoundException", () => {
    const error = new NotFoundException("not found");

    expect(error).toBeInstanceOf(NotFoundException);
    expect(error).toBeInstanceOf(BaseExceptions);
    expect(error.message).toBe("not found");
    expect(error.status).toBe(404);
    expect(error.name).toBe("NotFoundException");
  });

  it("should create UnavailableException", () => {
    const error = new UnavailableException("service unavailable");

    expect(error).toBeInstanceOf(UnavailableException);
    expect(error.message).toBe("service unavailable");
    expect(error.status).toBe(503);
    expect(error.name).toBe("UnavailableException");
  });

  it("should create UnprocessableEntityException", () => {
    const error = new unprocessableEntityException("invalid entity");

    expect(error).toBeInstanceOf(unprocessableEntityException);
    expect(error.message).toBe("invalid entity");
    expect(error.status).toBe(422);
    expect(error.name).toBe("unprocessableEntityException");
  });

  it("should create InternalErrorException and log error", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});

    const error = new InternalErrorException("something broke");

    expect(error).toBeInstanceOf(InternalErrorException);
    expect(error.message).toBe("Internal Server Error");
    expect(error.status).toBe(500);
    expect(error.name).toBe("InternalErrorException");

    spy.mockRestore();
  });
});
