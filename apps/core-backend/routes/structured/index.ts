import express from "express";
import { registerRoutes } from "@azimut/http";
import createStructuredRoutes from "./structured.routes";

const structuredRouter = express.Router();

registerRoutes(structuredRouter, createStructuredRoutes());

export default structuredRouter;
