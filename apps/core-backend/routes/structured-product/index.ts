import express from "express";
import { registerRoutes } from "@azimut/http";
import createStructuredProductRoutes from "./structured-product.routes";

const structuredProductRouter = express.Router();

registerRoutes(structuredProductRouter, createStructuredProductRoutes());

export default structuredProductRouter;
