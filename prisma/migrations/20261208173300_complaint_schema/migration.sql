CREATE TABLE "ComplaintCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplaintCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ComplaintCategory_name_key" ON "ComplaintCategory"("name");

ALTER TABLE "Complaint"
    DROP CONSTRAINT "Complaint_tenantId_fkey",
    DROP CONSTRAINT "Complaint_assignedStaffId_fkey";

ALTER TABLE "Complaint"
    RENAME COLUMN "tenantId" TO "legacyTenantId";

ALTER TABLE "Complaint"
    RENAME COLUMN "category" TO "legacyCategory";

ALTER TABLE "Complaint"
    RENAME COLUMN "assignedStaffId" TO "legacyAssignedStaffId";

ALTER TABLE "Complaint"
    ALTER COLUMN "legacyTenantId" DROP NOT NULL,
    ALTER COLUMN "legacyCategory" DROP NOT NULL;

ALTER TABLE "Complaint"
    ALTER COLUMN "status" DROP DEFAULT;

ALTER TYPE "ComplaintStatus" RENAME TO "ComplaintStatus_legacy";

CREATE TYPE "ComplaintStatus" AS ENUM (
    'NEW',
    'ASSIGNED',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED',
    'REJECTED',
    'CANCELLED'
);

ALTER TABLE "Complaint"
    ALTER COLUMN "status" TYPE "ComplaintStatus"
    USING (
        CASE "status"::TEXT
            WHEN 'OPEN' THEN 'NEW'
            ELSE "status"::TEXT
        END
    )::"ComplaintStatus",
    ALTER COLUMN "status" SET DEFAULT 'NEW';

DROP TYPE "ComplaintStatus_legacy";

CREATE TYPE "ComplaintPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

ALTER TABLE "Complaint"
    ADD COLUMN "assignedTo" TEXT,
    ADD COLUMN "branchId" TEXT,
    ADD COLUMN "building" TEXT,
    ADD COLUMN "categoryId" TEXT,
    ADD COLUMN "categoryName" TEXT,
    ADD COLUMN "closedAt" TIMESTAMP(3),
    ADD COLUMN "floor" TEXT,
    ADD COLUMN "internalNotes" TEXT,
    ADD COLUMN "mobileNumber" TEXT,
    ADD COLUMN "priority" "ComplaintPriority" NOT NULL DEFAULT 'MEDIUM',
    ADD COLUMN "residentName" TEXT,
    ADD COLUMN "resolutionNotes" TEXT,
    ADD COLUMN "resolvedAt" TIMESTAMP(3),
    ADD COLUMN "roomNumber" TEXT,
    ADD COLUMN "complaintNumber" TEXT;

INSERT INTO "ComplaintCategory" ("id", "name", "createdAt", "updatedAt")
SELECT gen_random_uuid()::TEXT, categories."name", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM (
    SELECT DISTINCT "legacyCategory" AS "name"
    FROM "Complaint"
    WHERE "legacyCategory" IS NOT NULL
) AS categories;

UPDATE "Complaint" AS complaint
SET
    "categoryName" = complaint."legacyCategory",
    "complaintNumber" = 'LEGACY-' || complaint."id",
    "roomNumber" = COALESCE(room."number", 'Unknown'),
    "floor" = building_floor."number"::TEXT,
    "residentName" = tenant."name",
    "mobileNumber" = tenant."phone",
    "assignedTo" = COALESCE(
        (SELECT staff."name" FROM "Staff" AS staff WHERE staff."id" = complaint."legacyAssignedStaffId"),
        complaint."legacyAssignedStaffId"
    ),
    "resolvedAt" = CASE
        WHEN complaint."status" = 'RESOLVED' THEN complaint."updatedAt"
        ELSE NULL
    END,
    "closedAt" = CASE
        WHEN complaint."status" = 'CLOSED' THEN complaint."updatedAt"
        ELSE NULL
    END
FROM "Tenant" AS tenant
LEFT JOIN "Bed" AS bed ON bed."id" = tenant."bedId"
LEFT JOIN "Room" AS room ON room."id" = bed."roomId"
LEFT JOIN "Floor" AS building_floor ON building_floor."id" = room."floorId"
WHERE tenant."id" = complaint."legacyTenantId";

UPDATE "Complaint"
SET
    "categoryName" = COALESCE("categoryName", "legacyCategory"),
    "complaintNumber" = COALESCE("complaintNumber", 'LEGACY-' || "id"),
    "roomNumber" = COALESCE("roomNumber", 'Unknown');

UPDATE "Complaint" AS complaint
SET "categoryId" = category."id"
FROM "ComplaintCategory" AS category
WHERE category."name" = complaint."categoryName";

ALTER TABLE "Complaint"
    ALTER COLUMN "categoryName" SET NOT NULL,
    ALTER COLUMN "roomNumber" SET NOT NULL,
    ALTER COLUMN "complaintNumber" SET NOT NULL;

CREATE UNIQUE INDEX "Complaint_complaintNumber_key" ON "Complaint"("complaintNumber");
CREATE INDEX "Complaint_pgId_priority_idx" ON "Complaint"("pgId", "priority");
CREATE INDEX "Complaint_pgId_createdAt_idx" ON "Complaint"("pgId", "createdAt");
CREATE INDEX "Complaint_resolvedAt_idx" ON "Complaint"("resolvedAt");

ALTER TABLE "Complaint"
    ADD CONSTRAINT "Complaint_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "ComplaintCategory"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ComplaintImage" (
    "id" TEXT NOT NULL,
    "complaintId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SUBMISSION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplaintImage_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ComplaintImage"
    ADD CONSTRAINT "ComplaintImage_complaintId_fkey"
    FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ComplaintTimeline" (
    "id" TEXT NOT NULL,
    "complaintId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "remarks" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplaintTimeline_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ComplaintTimeline"
    ADD CONSTRAINT "ComplaintTimeline_complaintId_fkey"
    FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
