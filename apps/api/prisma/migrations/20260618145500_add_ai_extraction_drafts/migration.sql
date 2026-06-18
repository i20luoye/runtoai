-- CreateEnum
CREATE TYPE "AiExtractionDraftStatus" AS ENUM ('pending_review', 'in_review', 'needs_rewrite', 'rejected', 'duplicate', 'blocked_risk');

-- CreateTable
CREATE TABLE "ai_extraction_drafts" (
    "id" TEXT NOT NULL,
    "sourceType" TEXT NOT NULL DEFAULT 'phase_8b_poc',
    "sourceName" TEXT,
    "sourceUrl" TEXT,
    "aiProvider" TEXT,
    "aiModel" TEXT,
    "promptVersion" TEXT,
    "aiConfidenceScore" INTEGER,
    "aiManualEditLevel" TEXT,
    "humanManualEditLevel" TEXT,
    "draftReadiness" TEXT,
    "status" "AiExtractionDraftStatus" NOT NULL DEFAULT 'pending_review',
    "aiResult" JSONB NOT NULL,
    "fieldReviews" JSONB,
    "riskFlags" JSONB,
    "uncertainFields" JSONB,
    "lowInfoMode" BOOLEAN NOT NULL DEFAULT false,
    "lowInfoReasons" JSONB,
    "reviewNotes" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_extraction_drafts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_extraction_drafts_status_idx" ON "ai_extraction_drafts"("status");

-- CreateIndex
CREATE INDEX "ai_extraction_drafts_sourceUrl_idx" ON "ai_extraction_drafts"("sourceUrl");

-- CreateIndex
CREATE INDEX "ai_extraction_drafts_createdAt_idx" ON "ai_extraction_drafts"("createdAt");

