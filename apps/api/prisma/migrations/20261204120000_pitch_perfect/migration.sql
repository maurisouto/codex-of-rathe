-- CreateTable
CREATE TABLE "pitch_perfect_runs" (
    "id" UUID NOT NULL,
    "owner_key" TEXT NOT NULL,
    "user_id" UUID,
    "start_request_id" UUID NOT NULL,
    "puzzle_id" TEXT NOT NULL,
    "puzzle_key" TEXT NOT NULL,
    "schema_version" TEXT NOT NULL,
    "rules_profile" TEXT NOT NULL,
    "maximum" INTEGER NOT NULL,
    "puzzle" JSONB NOT NULL,
    "state" JSONB NOT NULL,
    "looked_at" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "action_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pitch_perfect_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pitch_perfect_commands" (
    "run_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "payload" TEXT NOT NULL,
    "response" JSONB NOT NULL,

    CONSTRAINT "pitch_perfect_commands_pkey" PRIMARY KEY ("run_id","request_id")
);

-- CreateTable
CREATE TABLE "pitch_perfect_results" (
    "run_id" UUID NOT NULL,
    "user_id" UUID,
    "puzzle_key" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL,
    "perfect" BOOLEAN NOT NULL,
    "score" INTEGER NOT NULL,
    "summary" JSONB NOT NULL,
    "completed_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pitch_perfect_results_pkey" PRIMARY KEY ("run_id")
);

-- CreateTable
CREATE TABLE "pitch_perfect_stats" (
    "user_id" UUID NOT NULL,
    "puzzle_key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL,
    "completions" INTEGER NOT NULL,
    "perfects" INTEGER NOT NULL,
    "best_score" INTEGER,

    CONSTRAINT "pitch_perfect_stats_pkey" PRIMARY KEY ("user_id","puzzle_key")
);

-- CreateTable
CREATE TABLE "pitch_perfect_bests" (
    "user_id" UUID NOT NULL,
    "puzzle_key" TEXT NOT NULL,
    "run_id" UUID NOT NULL,
    "perfect" BOOLEAN NOT NULL,
    "attempts" INTEGER NOT NULL,
    "achieved_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "pitch_perfect_bests_pkey" PRIMARY KEY ("user_id","puzzle_key")
);

-- CreateIndex
CREATE INDEX "pitch_perfect_runs_user_id_puzzle_key_idx" ON "pitch_perfect_runs"("user_id", "puzzle_key");

-- CreateIndex
CREATE UNIQUE INDEX "pitch_perfect_runs_owner_key_start_request_id_key" ON "pitch_perfect_runs"("owner_key", "start_request_id");

-- CreateIndex
CREATE INDEX "pitch_perfect_results_user_id_puzzle_key_idx" ON "pitch_perfect_results"("user_id", "puzzle_key");

-- CreateIndex
CREATE UNIQUE INDEX "pitch_perfect_bests_run_id_key" ON "pitch_perfect_bests"("run_id");

-- CreateIndex
CREATE INDEX "pitch_perfect_bests_puzzle_key_user_id_idx" ON "pitch_perfect_bests"("puzzle_key", "user_id");

-- AddForeignKey
ALTER TABLE "pitch_perfect_runs" ADD CONSTRAINT "pitch_perfect_runs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_commands" ADD CONSTRAINT "pitch_perfect_commands_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "pitch_perfect_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_results" ADD CONSTRAINT "pitch_perfect_results_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "pitch_perfect_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_results" ADD CONSTRAINT "pitch_perfect_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_stats" ADD CONSTRAINT "pitch_perfect_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_bests" ADD CONSTRAINT "pitch_perfect_bests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pitch_perfect_bests" ADD CONSTRAINT "pitch_perfect_bests_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "pitch_perfect_results"("run_id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Only active runs participate in the owner and puzzle uniqueness constraint.
CREATE UNIQUE INDEX "pitch_perfect_runs_one_active_per_owner_puzzle"
ON "pitch_perfect_runs" ("owner_key", "puzzle_id") WHERE "status" = 'active';
