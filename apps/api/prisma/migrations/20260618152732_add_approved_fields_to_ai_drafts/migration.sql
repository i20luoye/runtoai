-- AlterEnum
ALTER TYPE "AiExtractionDraftStatus" ADD VALUE 'approved_as_tool_draft';

-- AlterTable
ALTER TABLE "ai_extraction_drafts" ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" TEXT,
ADD COLUMN     "approvedToolId" TEXT;
