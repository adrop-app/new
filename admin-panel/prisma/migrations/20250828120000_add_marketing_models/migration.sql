-- CreateTable
CREATE TABLE "marketing_campaigns" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "channel" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "targets" TEXT NOT NULL DEFAULT '[]',
    "scheduledAt" DATETIME,
    "startedAt" DATETIME,
    "endedAt" DATETIME,
    "budget" REAL,
    "spentBudget" REAL NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "totalSent" INTEGER NOT NULL DEFAULT 0,
    "delivered" INTEGER NOT NULL DEFAULT 0,
    "opened" INTEGER NOT NULL DEFAULT 0,
    "clicked" INTEGER NOT NULL DEFAULT 0,
    "converted" INTEGER NOT NULL DEFAULT 0,
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "marketing_coupons" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "value" REAL NOT NULL,
    "minOrder" REAL,
    "maxDiscount" REAL,
    "maxUses" INTEGER,
    "usedCount" INTEGER NOT NULL DEFAULT 0,
    "validFrom" DATETIME NOT NULL,
    "validTo" DATETIME NOT NULL,
    "segments" TEXT NOT NULL DEFAULT '[]',
    "applicableItems" TEXT NOT NULL DEFAULT '[]',
    "excludedItems" TEXT NOT NULL DEFAULT '[]',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "marketing_messages" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "targets" TEXT NOT NULL DEFAULT '[]',
    "scheduledAt" DATETIME,
    "sentAt" DATETIME,
    "template" TEXT,
    "variables" TEXT NOT NULL DEFAULT '{}',
    "totalSent" INTEGER NOT NULL DEFAULT 0,
    "delivered" INTEGER NOT NULL DEFAULT 0,
    "opened" INTEGER NOT NULL DEFAULT 0,
    "clicked" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "marketing_segments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "conditions" TEXT NOT NULL,
    "memberCount" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "marketing_referrals" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "referrerReward" REAL NOT NULL,
    "refereeReward" REAL NOT NULL,
    "rewardType" TEXT NOT NULL,
    "codePattern" TEXT NOT NULL,
    "validFrom" DATETIME NOT NULL,
    "validTo" DATETIME NOT NULL,
    "maxReferrals" INTEGER,
    "minOrderAmount" REAL,
    "totalReferrals" INTEGER NOT NULL DEFAULT 0,
    "totalRewards" REAL NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "marketing_budgets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "totalBudget" REAL NOT NULL,
    "spentBudget" REAL NOT NULL DEFAULT 0,
    "period" TEXT NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "campaigns" TEXT NOT NULL DEFAULT '[]',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "isTestData" BOOLEAN NOT NULL DEFAULT false,
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "marketing_campaigns_status_idx" ON "marketing_campaigns"("status");

-- CreateIndex
CREATE INDEX "marketing_campaigns_channel_idx" ON "marketing_campaigns"("channel");

-- CreateIndex
CREATE INDEX "marketing_campaigns_scheduledAt_idx" ON "marketing_campaigns"("scheduledAt");

-- CreateIndex
CREATE UNIQUE INDEX "marketing_coupons_code_key" ON "marketing_coupons"("code");

-- CreateIndex
CREATE INDEX "marketing_coupons_type_idx" ON "marketing_coupons"("type");

-- CreateIndex
CREATE INDEX "marketing_coupons_validFrom_validTo_idx" ON "marketing_coupons"("validFrom", "validTo");

-- CreateIndex
CREATE INDEX "marketing_messages_type_idx" ON "marketing_messages"("type");

-- CreateIndex
CREATE INDEX "marketing_messages_channel_idx" ON "marketing_messages"("channel");

-- CreateIndex
CREATE INDEX "marketing_messages_scheduledAt_idx" ON "marketing_messages"("scheduledAt");

-- CreateIndex
CREATE INDEX "marketing_referrals_rewardType_idx" ON "marketing_referrals"("rewardType");

-- CreateIndex
CREATE INDEX "marketing_referrals_validFrom_validTo_idx" ON "marketing_referrals"("validFrom", "validTo");

-- CreateIndex
CREATE INDEX "marketing_budgets_category_idx" ON "marketing_budgets"("category");

-- CreateIndex
CREATE INDEX "marketing_budgets_period_idx" ON "marketing_budgets"("period");

-- CreateIndex
CREATE INDEX "marketing_budgets_startDate_endDate_idx" ON "marketing_budgets"("startDate", "endDate");
