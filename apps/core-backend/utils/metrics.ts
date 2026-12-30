import { Counter } from "prom-client";

/** Simulations par transition, comptées là où core-backend les garde : un événement Kafka rejoué ne compte pas deux fois. */
export const simulations = new Counter({
    name: "simulations_total",
    help: "Simulations de backtest par statut atteint",
    labelNames: ["status"],
});
