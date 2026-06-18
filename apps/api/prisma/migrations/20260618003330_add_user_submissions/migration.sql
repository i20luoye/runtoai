-- CreateEnum
CREATE TYPE "ToolSubmissionStatus" AS ENUM ('pending', 'reviewing', 'approved', 'rejected', 'converted', 'archived');

-- CreateTable
CREATE TABLE "tool_submissions" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "websiteUrl" TEXT NOT NULL,
    "logoUrl" TEXT,
    "tagline" TEXT,
    "description" TEXT,
    "pricingType" "PricingType" DEFAULT 'unknown',
    "categoryId" TEXT,
    "tagIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "submitterName" TEXT,
    "submitterEmail" TEXT,
    "submitterNote" TEXT,
    "adminNote" TEXT,
    "status" "ToolSubmissionStatus" NOT NULL DEFAULT 'pending',
    "convertedToolId" TEXT,
    "convertedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tool_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tool_submissions_convertedToolId_key" ON "tool_submissions"("convertedToolId");

-- CreateIndex
CREATE INDEX "tool_submissions_status_idx" ON "tool_submissions"("status");

-- AddForeignKey
ALTER TABLE "tool_submissions" ADD CONSTRAINT "tool_submissions_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tool_submissions" ADD CONSTRAINT "tool_submissions_convertedToolId_fkey" FOREIGN KEY ("convertedToolId") REFERENCES "tools"("id") ON DELETE SET NULL ON UPDATE CASCADE;
