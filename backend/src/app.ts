import "reflect-metadata";
import express from "express";
import cors from "cors";
import routes from "./infra/http/routes";
import "dotenv/config";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:4200",
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);
app.use("/api", routes);
export default app;
