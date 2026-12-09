-- CreateEnum
CREATE TYPE "StructuredProductStatus" AS ENUM ('DRAFT', 'ISSUED', 'REDEEMED');

-- CreateTable
CREATE TABLE "StructuredProduct" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" "StructuredProductStatus" NOT NULL DEFAULT 'DRAFT',
    "input" JSONB NOT NULL,
    "result" JSONB,
    "issueDate" DATE,
    "autoTracking" BOOLEAN NOT NULL DEFAULT false,
    "snapshots" JSONB NOT NULL DEFAULT '[]',
    "events" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StructuredProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StructuredProduct_userId_createdAt_idx" ON "StructuredProduct"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "StructuredProduct" ADD CONSTRAINT "StructuredProduct_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
