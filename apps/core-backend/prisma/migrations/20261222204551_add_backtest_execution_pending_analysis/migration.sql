-- AlterTable
ALTER TABLE "BacktestExecution" ADD COLUMN     "pendingProjection" JSONB,
ADD COLUMN     "pendingProjectionAt" TIMESTAMP(3),
ADD COLUMN     "pendingProjectionDurationMs" INTEGER,
ADD COLUMN     "pendingRisk" JSONB,
ADD COLUMN     "pendingRiskAt" TIMESTAMP(3);
