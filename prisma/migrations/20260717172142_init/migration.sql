-- CreateTable
CREATE TABLE "WhatsAppConfig" (
    "id" TEXT NOT NULL,
    "pgId" TEXT NOT NULL,
    "accessTokenEncrypted" TEXT NOT NULL,
    "phoneNumberId" TEXT NOT NULL,
    "wabaId" TEXT NOT NULL,
    "verifiedNumber" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "webhookVerifyToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WhatsAppMessageLog" (
    "id" TEXT NOT NULL,
    "pgId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "tenantPhone" TEXT NOT NULL,
    "messageType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "errorMessage" TEXT,
    "metaMessageId" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WhatsAppMessageLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppConfig_pgId_key" ON "WhatsAppConfig"("pgId");

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppMessageLog_metaMessageId_key" ON "WhatsAppMessageLog"("metaMessageId");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_pgId_idx" ON "WhatsAppMessageLog"("pgId");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_tenantId_idx" ON "WhatsAppMessageLog"("tenantId");

-- CreateIndex
CREATE INDEX "Complaint_pgId_status_idx" ON "Complaint"("pgId", "status");

-- CreateIndex
CREATE INDEX "Payment_pgId_status_idx" ON "Payment"("pgId", "status");

-- CreateIndex
CREATE INDEX "Rent_pgId_month_year_idx" ON "Rent"("pgId", "month", "year");

-- CreateIndex
CREATE INDEX "Tenant_pgId_idx" ON "Tenant"("pgId");

-- CreateIndex
CREATE INDEX "Tenant_bedId_idx" ON "Tenant"("bedId");

-- AddForeignKey
ALTER TABLE "WhatsAppConfig" ADD CONSTRAINT "WhatsAppConfig_pgId_fkey" FOREIGN KEY ("pgId") REFERENCES "PG"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WhatsAppMessageLog" ADD CONSTRAINT "WhatsAppMessageLog_pgId_fkey" FOREIGN KEY ("pgId") REFERENCES "PG"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WhatsAppMessageLog" ADD CONSTRAINT "WhatsAppMessageLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
