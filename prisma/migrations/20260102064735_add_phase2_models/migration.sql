-- CreateEnum
CREATE TYPE "public"."InterviewStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "public"."profiles" ADD COLUMN     "hireableScore" INTEGER,
ADD COLUMN     "lastScoredAt" TIMESTAMP(3),
ADD COLUMN     "targetRoleId" TEXT;

-- CreateTable
CREATE TABLE "public"."platform_stats" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "githubUsername" TEXT,
    "githubConnected" BOOLEAN NOT NULL DEFAULT false,
    "githubStars" INTEGER NOT NULL DEFAULT 0,
    "githubRepos" INTEGER NOT NULL DEFAULT 0,
    "githubFollowers" INTEGER NOT NULL DEFAULT 0,
    "githubContribs" INTEGER NOT NULL DEFAULT 0,
    "githubLanguages" JSONB,
    "leetcodeUsername" TEXT,
    "leetcodeConnected" BOOLEAN NOT NULL DEFAULT false,
    "leetcodeSolved" INTEGER NOT NULL DEFAULT 0,
    "leetcodeEasy" INTEGER NOT NULL DEFAULT 0,
    "leetcodeMedium" INTEGER NOT NULL DEFAULT 0,
    "leetcodeHard" INTEGER NOT NULL DEFAULT 0,
    "leetcodeRanking" INTEGER,
    "codeforcesHandle" TEXT,
    "codeforcesConnected" BOOLEAN NOT NULL DEFAULT false,
    "codeforcesRating" INTEGER,
    "codeforcesMaxRating" INTEGER,
    "codeforcesRank" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."role_templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "axes" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."axis_scores" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "axisKey" TEXT NOT NULL,
    "axisLabel" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "reasoning" TEXT,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "axis_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."interviews" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "status" "public"."InterviewStatus" NOT NULL DEFAULT 'PENDING',
    "questions" JSONB,
    "transcript" JSONB,
    "aiGrade" INTEGER,
    "aiFeedback" TEXT,
    "duration" INTEGER,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "interviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "platform_stats_profileId_key" ON "public"."platform_stats"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "role_templates_name_key" ON "public"."role_templates"("name");

-- CreateIndex
CREATE UNIQUE INDEX "role_templates_slug_key" ON "public"."role_templates"("slug");

-- CreateIndex
CREATE INDEX "axis_scores_profileId_idx" ON "public"."axis_scores"("profileId");

-- CreateIndex
CREATE UNIQUE INDEX "axis_scores_profileId_axisKey_key" ON "public"."axis_scores"("profileId", "axisKey");

-- CreateIndex
CREATE INDEX "interviews_profileId_status_idx" ON "public"."interviews"("profileId", "status");

-- AddForeignKey
ALTER TABLE "public"."platform_stats" ADD CONSTRAINT "platform_stats_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."axis_scores" ADD CONSTRAINT "axis_scores_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."interviews" ADD CONSTRAINT "interviews_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
