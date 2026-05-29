import { Router } from "express";
import { container } from "tsyringe";
import "../../../shared/injections";

import { MarketController } from "../controllers/market.ontroller";

const router = Router();

const controller = container.resolve(MarketController);

// routes
router.get("/market", controller.list.bind(controller));
router.get("/market/:symbol", controller.getBySymbol.bind(controller));

export default router;
