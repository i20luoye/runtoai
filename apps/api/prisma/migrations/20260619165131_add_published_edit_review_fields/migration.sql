-- AlterTable
ALTER TABLE "tools" ADD COLUMN     "lastEditedAfterPublishAt" TIMESTAMP(3),
ADD COLUMN     "lastReviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewRequired" BOOLEAN NOT NULL DEFAULT false;
