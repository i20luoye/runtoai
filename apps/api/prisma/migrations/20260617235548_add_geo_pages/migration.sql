-- CreateEnum
CREATE TYPE "GeoPageType" AS ENUM ('scenario', 'best_tools', 'alternatives', 'comparison', 'guide', 'faq');

-- CreateEnum
CREATE TYPE "GeoPageStatus" AS ENUM ('draft', 'published', 'archived');

-- CreateTable
CREATE TABLE "geo_pages" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "GeoPageType" NOT NULL,
    "summary" TEXT NOT NULL,
    "answerSnippet" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "GeoPageStatus" NOT NULL DEFAULT 'draft',
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "canonicalUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "geo_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "geo_page_tools" (
    "id" TEXT NOT NULL,
    "geoPageId" TEXT NOT NULL,
    "toolId" TEXT NOT NULL,
    "reason" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isRecommended" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "geo_page_tools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "geo_page_faqs" (
    "id" TEXT NOT NULL,
    "geoPageId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "geo_page_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "geo_pages_slug_key" ON "geo_pages"("slug");

-- CreateIndex
CREATE INDEX "geo_pages_status_type_sortOrder_idx" ON "geo_pages"("status", "type", "sortOrder");

-- CreateIndex
CREATE INDEX "geo_pages_publishedAt_idx" ON "geo_pages"("publishedAt");

-- CreateIndex
CREATE INDEX "geo_page_tools_toolId_idx" ON "geo_page_tools"("toolId");

-- CreateIndex
CREATE UNIQUE INDEX "geo_page_tools_geoPageId_toolId_key" ON "geo_page_tools"("geoPageId", "toolId");

-- CreateIndex
CREATE INDEX "geo_page_faqs_geoPageId_sortOrder_idx" ON "geo_page_faqs"("geoPageId", "sortOrder");

-- AddForeignKey
ALTER TABLE "geo_page_tools" ADD CONSTRAINT "geo_page_tools_geoPageId_fkey" FOREIGN KEY ("geoPageId") REFERENCES "geo_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "geo_page_tools" ADD CONSTRAINT "geo_page_tools_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "tools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "geo_page_faqs" ADD CONSTRAINT "geo_page_faqs_geoPageId_fkey" FOREIGN KEY ("geoPageId") REFERENCES "geo_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
