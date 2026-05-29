import { container } from "tsyringe";

import { OrderUseCase } from "../domain/ports/in/order.usecase";
import { OrderUseCaseImpl } from "../application/useCase/order.usecase";

import { OrderRepository } from "../domain/ports/out/order.repository";
import { OrderRepositoryImpl } from "../infra/repositories/order.repository";

import { PositionRepositoryImpl } from "../infra/repositories/position.repository";
import { PositionRepository } from "../domain/ports/out/position.repository";

import { MarketServiceImpl } from "../application/service/market.service";
import { MarketService } from "../domain/ports/in/market.service";

import { UserRepository } from "../domain/ports/out/user.repository";
import { UserRepositoryImpl } from "../infra/repositories/user.repository";

import { UserUseCaseImpl } from "../application/useCase/user.usecase";
import { UserUseCase } from "../domain/ports/in/user.usecase";

import { OrderProcessorService } from "../application/useCase/orderProcessor.useCase";
import { AssetRepository } from "../domain/ports/out/asset.repository";
import { AssetRepositoryImpl } from "../infra/repositories/asset.repository";

container.registerSingleton<OrderUseCase>("OrderUseCase", OrderUseCaseImpl);
container.registerSingleton<OrderRepository>(
  "OrderRepository",
  OrderRepositoryImpl,
);

container.registerSingleton<UserRepository>(
  "UserRepository",
  UserRepositoryImpl,
);
container.registerSingleton<UserUseCase>("UserUseCase", UserUseCaseImpl);

container.registerSingleton<PositionRepository>(
  "PositionRepository",
  PositionRepositoryImpl,
);
container.registerSingleton<MarketService>("MarketService", MarketServiceImpl);

container.registerSingleton<OrderProcessorService>(
  "orderProcessor",
  OrderProcessorService,
);
container.registerSingleton<MarketService>("MarketService", MarketServiceImpl);

container.registerSingleton<AssetRepository>(
  "AssetRepository",
  AssetRepositoryImpl,
);
