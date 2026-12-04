-- CreateTable
CREATE TABLE "pitch_perfect_start_requests" (
    "owner_key" TEXT NOT NULL,
    "request_id" UUID NOT NULL,
    "payload" TEXT NOT NULL,
    "run_id" UUID NOT NULL,
    "created" BOOLEAN NOT NULL,
    "response" JSONB NOT NULL,

    CONSTRAINT "pitch_perfect_start_requests_pkey" PRIMARY KEY ("owner_key","request_id")
);

-- CreateIndex
CREATE INDEX "pitch_perfect_start_requests_run_id_idx" ON "pitch_perfect_start_requests"("run_id");

-- AddForeignKey
ALTER TABLE "pitch_perfect_start_requests" ADD CONSTRAINT "pitch_perfect_start_requests_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "pitch_perfect_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

