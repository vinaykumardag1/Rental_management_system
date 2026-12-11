-- CreateEnum
CREATE TYPE "VisitBookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "CallDirection" AS ENUM ('INBOUND', 'OUTBOUND');

-- CreateTable
CREATE TABLE "pg_visit_bookings" (
    "id" TEXT NOT NULL,
    "pg_id" TEXT NOT NULL,
    "lead_name" TEXT NOT NULL,
    "lead_phone" TEXT NOT NULL,
    "sharing_type" TEXT NOT NULL,
    "visit_date" TEXT NOT NULL,
    "visit_time" TEXT NOT NULL,
    "status" "VisitBookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "call_transcript_summary" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pg_visit_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_call_logs" (
    "id" TEXT NOT NULL,
    "pg_id" TEXT NOT NULL,
    "caller_phone" TEXT NOT NULL,
    "call_direction" "CallDirection" NOT NULL DEFAULT 'INBOUND',
    "intent" TEXT,
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "summary" TEXT,
    "recording_or_transcript" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_call_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pg_visit_bookings_pg_id_status_idx" ON "pg_visit_bookings"("pg_id", "status");

-- CreateIndex
CREATE INDEX "pg_visit_bookings_pg_id_created_at_idx" ON "pg_visit_bookings"("pg_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_call_logs_pg_id_created_at_idx" ON "ai_call_logs"("pg_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_call_logs_pg_id_intent_idx" ON "ai_call_logs"("pg_id", "intent");

-- AddForeignKey
ALTER TABLE "pg_visit_bookings" ADD CONSTRAINT "pg_visit_bookings_pg_id_fkey" FOREIGN KEY ("pg_id") REFERENCES "PG"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_call_logs" ADD CONSTRAINT "ai_call_logs_pg_id_fkey" FOREIGN KEY ("pg_id") REFERENCES "PG"("id") ON DELETE CASCADE ON UPDATE CASCADE;
