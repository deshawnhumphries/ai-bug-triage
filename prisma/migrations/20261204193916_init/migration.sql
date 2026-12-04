-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "BugCategory" AS ENUM ('UI_UX', 'FUNCTIONAL', 'PERFORMANCE', 'SECURITY', 'API_INTEGRATION', 'DATABASE', 'AUTHENTICATION_AUTHORIZATION', 'INFRASTRUCTURE_DEPLOYMENT', 'COMPATIBILITY', 'OTHER');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('NEW', 'TRIAGED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "AIExecutionStatus" AS ENUM ('RUNNING', 'SUCCEEDED', 'FAILED');

-- CreateTable
CREATE TABLE "BugReport" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "expectedBehavior" TEXT,
    "actualBehavior" TEXT,
    "stepsToReproduce" TEXT,
    "environment" TEXT,
    "errorMessage" TEXT,
    "attachmentUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BugReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIExecution" (
    "id" TEXT NOT NULL,
    "bugReportId" TEXT NOT NULL,
    "status" "AIExecutionStatus" NOT NULL DEFAULT 'RUNNING',
    "provider" TEXT NOT NULL DEFAULT 'openai',
    "model" TEXT NOT NULL,
    "attemptNumber" INTEGER NOT NULL DEFAULT 1,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "durationMs" INTEGER,
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "errorCode" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIExecution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIAnalysis" (
    "id" TEXT NOT NULL,
    "bugReportId" TEXT NOT NULL,
    "executionId" TEXT NOT NULL,
    "severity" "Severity" NOT NULL,
    "category" "BugCategory" NOT NULL,
    "suggestedTitle" TEXT NOT NULL,
    "suggestedDescription" TEXT NOT NULL,
    "suggestedSteps" TEXT,
    "missingInformation" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "severityReasoning" TEXT NOT NULL,
    "categoryReasoning" TEXT NOT NULL,
    "analysisSummary" TEXT NOT NULL,
    "confidenceScore" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "expectedBehavior" TEXT,
    "actualBehavior" TEXT,
    "stepsToReproduce" TEXT,
    "environment" TEXT,
    "errorMessage" TEXT,
    "severity" "Severity" NOT NULL,
    "category" "BugCategory" NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'TRIAGED',
    "bugReportId" TEXT NOT NULL,
    "analysisId" TEXT NOT NULL,
    "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BugReport_createdAt_idx" ON "BugReport"("createdAt");

-- CreateIndex
CREATE INDEX "AIExecution_status_idx" ON "AIExecution"("status");

-- CreateIndex
CREATE INDEX "AIExecution_createdAt_idx" ON "AIExecution"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AIExecution_bugReportId_attemptNumber_key" ON "AIExecution"("bugReportId", "attemptNumber");

-- CreateIndex
CREATE UNIQUE INDEX "AIAnalysis_executionId_key" ON "AIAnalysis"("executionId");

-- CreateIndex
CREATE INDEX "AIAnalysis_bugReportId_idx" ON "AIAnalysis"("bugReportId");

-- CreateIndex
CREATE INDEX "AIAnalysis_severity_idx" ON "AIAnalysis"("severity");

-- CreateIndex
CREATE INDEX "AIAnalysis_category_idx" ON "AIAnalysis"("category");

-- CreateIndex
CREATE INDEX "AIAnalysis_createdAt_idx" ON "AIAnalysis"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_bugReportId_key" ON "Ticket"("bugReportId");

-- CreateIndex
CREATE UNIQUE INDEX "Ticket_analysisId_key" ON "Ticket"("analysisId");

-- CreateIndex
CREATE INDEX "Ticket_status_idx" ON "Ticket"("status");

-- CreateIndex
CREATE INDEX "Ticket_severity_idx" ON "Ticket"("severity");

-- CreateIndex
CREATE INDEX "Ticket_category_idx" ON "Ticket"("category");

-- CreateIndex
CREATE INDEX "Ticket_createdAt_idx" ON "Ticket"("createdAt");

-- AddForeignKey
ALTER TABLE "AIExecution" ADD CONSTRAINT "AIExecution_bugReportId_fkey" FOREIGN KEY ("bugReportId") REFERENCES "BugReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIAnalysis" ADD CONSTRAINT "AIAnalysis_bugReportId_fkey" FOREIGN KEY ("bugReportId") REFERENCES "BugReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIAnalysis" ADD CONSTRAINT "AIAnalysis_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "AIExecution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_bugReportId_fkey" FOREIGN KEY ("bugReportId") REFERENCES "BugReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_analysisId_fkey" FOREIGN KEY ("analysisId") REFERENCES "AIAnalysis"("id") ON DELETE CASCADE ON UPDATE CASCADE;
