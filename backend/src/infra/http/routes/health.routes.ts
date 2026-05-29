// src/routes/health.routes.ts
import { Router } from "express";

const router = Router();

router.get("/health", (req, res) => {
  return res.json({ status: "ok" });
});

export default router;
