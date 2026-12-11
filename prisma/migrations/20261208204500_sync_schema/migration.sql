-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'CALL_SCHEDULED', 'CONVERTED', 'REJECTED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentMethod" ADD VALUE 'NEFT';
ALTER TYPE "PaymentMethod" ADD VALUE 'RTGS';
ALTER TYPE "PaymentMethod" ADD VALUE 'IMPS';
ALTER TYPE "PaymentMethod" ADD VALUE 'CREDIT_CARD';
ALTER TYPE "PaymentMethod" ADD VALUE 'DEBIT_CARD';
ALTER TYPE "PaymentMethod" ADD VALUE 'CHEQUE';
ALTER TYPE "PaymentMethod" ADD VALUE 'WALLET';
ALTER TYPE "PaymentMethod" ADD VALUE 'OTHER';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentStatus" ADD VALUE 'COMPLETED';
ALTER TYPE "PaymentStatus" ADD VALUE 'CANCELLED';

-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('SUPER_ADMIN', 'PG_OWNER', 'MANAGER');
ALTER TABLE "public"."User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'PG_OWNER';
COMMIT;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "StaffRole" ADD VALUE 'PLUMBER';
ALTER TYPE "StaffRole" ADD VALUE 'WIFI';
ALTER TYPE "StaffRole" ADD VALUE 'WATER';
ALTER TYPE "StaffRole" ADD VALUE 'OTHER';

-- DropForeignKey
ALTER TABLE "ComplaintReply" DROP CONSTRAINT "ComplaintReply_complaintId_fkey";

-- DropForeignKey
ALTER TABLE "ComplaintReply" DROP CONSTRAINT "ComplaintReply_userId_fkey";

-- DropForeignKey
ALTER TABLE "Rent" DROP CONSTRAINT "Rent_bedId_fkey";

-- DropForeignKey
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_userId_fkey";

-- AlterTable
ALTER TABLE "Complaint" DROP COLUMN "legacyAssignedStaffId",
DROP COLUMN "legacyCategory",
DROP COLUMN "legacyTenantId",
ADD COLUMN     "preferredVisitTime" TEXT;

-- AlterTable
ALTER TABLE "ElectricityBill" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Expense" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Inventory" ALTER COLUMN "stock" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "threshold" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "MaintenanceBill" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "PG" ADD COLUMN     "allowedFeatures" TEXT[] DEFAULT ARRAY['WHATSAPP', 'STAFF_MANAGEMENT']::TEXT[],
ALTER COLUMN "foodCharges" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "electricityRate" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "waterRate" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "maintenanceRate" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "depositAmount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "attachmentUrl" TEXT,
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "chequeDate" TIMESTAMP(3),
ADD COLUMN     "chequeNumber" TEXT,
ADD COLUMN     "collectedById" TEXT,
ADD COLUMN     "notes" TEXT,
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Purchase" ALTER COLUMN "quantity" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "unitPrice" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "totalPrice" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Rent" ADD COLUMN     "remainingBalance" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "totalPaid" DECIMAL(10,2) NOT NULL DEFAULT 0,
ALTER COLUMN "bedId" DROP NOT NULL,
ALTER COLUMN "rentAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "foodAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "electricityAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "waterAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "laundryAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "maintenanceAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "parkingAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "lateFee" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "prevBalance" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "totalAmount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Room" ALTER COLUMN "rentAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "depositAmount" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "maintenanceAmount" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Staff" ALTER COLUMN "salary" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Subscription" ALTER COLUMN "price" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'PG_OWNER';

-- AlterTable
ALTER TABLE "WaterBill" ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2);

-- DropTable
DROP TABLE "ComplaintReply";

-- CreateTable
CREATE TABLE "QRCode" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "branchId" TEXT,
    "building" TEXT,
    "floor" TEXT,
    "roomNumber" TEXT,
    "token" TEXT NOT NULL,
    "qrImage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QRCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "propertyName" TEXT,
    "city" TEXT,
    "planInterest" TEXT,
    "message" TEXT,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClientInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminComplaint" (
    "id" TEXT NOT NULL,
    "complaintNumber" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminComplaint_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "QRCode_token_key" ON "QRCode"("token");

-- CreateIndex
CREATE INDEX "QRCode_propertyId_idx" ON "QRCode"("propertyId");

-- CreateIndex
CREATE INDEX "ClientInquiry_status_idx" ON "ClientInquiry"("status");

-- CreateIndex
CREATE UNIQUE INDEX "AdminComplaint_complaintNumber_key" ON "AdminComplaint"("complaintNumber");

-- CreateIndex
CREATE INDEX "AdminComplaint_ownerId_idx" ON "AdminComplaint"("ownerId");

-- CreateIndex
CREATE INDEX "AdminComplaint_status_idx" ON "AdminComplaint"("status");

-- CreateIndex
CREATE INDEX "Complaint_complaintNumber_idx" ON "Complaint"("complaintNumber");

-- CreateIndex
CREATE INDEX "Expense_pgId_date_idx" ON "Expense"("pgId", "date");

-- CreateIndex
CREATE INDEX "Rent_pgId_status_idx" ON "Rent"("pgId", "status");

-- CreateIndex
CREATE INDEX "Rent_dueDate_idx" ON "Rent"("dueDate");

-- CreateIndex
CREATE INDEX "Tenant_pgId_status_idx" ON "Tenant"("pgId", "status");

-- CreateIndex
CREATE INDEX "Tenant_phone_idx" ON "Tenant"("phone");

-- CreateIndex
CREATE INDEX "WhatsAppMessageLog_pgId_status_idx" ON "WhatsAppMessageLog"("pgId", "status");

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rent" ADD CONSTRAINT "Rent_bedId_fkey" FOREIGN KEY ("bedId") REFERENCES "Bed"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_collectedById_fkey" FOREIGN KEY ("collectedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QRCode" ADD CONSTRAINT "QRCode_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "PG"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminComplaint" ADD CONSTRAINT "AdminComplaint_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
