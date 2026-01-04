-- CreateEnum
CREATE TYPE "public"."CandidateStatus" AS ENUM ('SAVED', 'CONTACTED', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "public"."saved_candidates" (
    "id" TEXT NOT NULL,
    "recruiterId" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "notes" TEXT,
    "status" "public"."CandidateStatus" NOT NULL DEFAULT 'SAVED',
    "tags" JSONB,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_candidates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_candidates_recruiterId_status_idx" ON "public"."saved_candidates"("recruiterId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "saved_candidates_recruiterId_profileId_key" ON "public"."saved_candidates"("recruiterId", "profileId");

-- AddForeignKey
ALTER TABLE "public"."saved_candidates" ADD CONSTRAINT "saved_candidates_recruiterId_fkey" FOREIGN KEY ("recruiterId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."saved_candidates" ADD CONSTRAINT "saved_candidates_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
