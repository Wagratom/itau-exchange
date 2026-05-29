import { Router } from "express";
import { container } from "tsyringe";
import "../../../shared/injections";

import { OrderController } from "../controllers/order.controller";

const router = Router();
const orderController = container.resolve(OrderController);

router.post("/orders", orderController.create);
router.get("/orders", orderController.listByStatus);

router.get("/orders/user/:userId", orderController.listByUser);
router.get("/orders/:orderId", orderController.getById);
router.delete("/orders/:orderId", orderController.cancel);
router.get("/orders/status:status", orderController.listByStatus);

export default router;
