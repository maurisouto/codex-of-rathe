-- CreateTable
CREATE TABLE "future_sight_snapshots" (
    "version_key" TEXT NOT NULL,
    "engine" BYTEA NOT NULL,

    CONSTRAINT "future_sight_snapshots_pkey" PRIMARY KEY ("version_key")
);

-- CreateTable
CREATE TABLE "future_sight_runs" (
    "id" UUID NOT NULL,
    "owner_key" TEXT NOT NULL,
    "user_id" UUID,
    "start_request_id" UUID NOT NULL,
    "version_key" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "history" JSONB NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "future_sight_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "future_sight_commands" (
    "run_id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "payload" TEXT NOT NULL,
    "response" JSONB NOT NULL,

    CONSTRAINT "future_sight_commands_pkey" PRIMARY KEY ("run_id","request_id")
);

-- CreateTable
CREATE TABLE "future_sight_results" (
    "run_id" UUID NOT NULL,
    "user_id" UUID,
    "version_key" TEXT NOT NULL,
    "card_id" TEXT NOT NULL,
    "summary" JSONB NOT NULL,

    CONSTRAINT "future_sight_results_pkey" PRIMARY KEY ("run_id")
);

-- CreateTable
CREATE TABLE "future_sight_stats" (
    "user_id" UUID NOT NULL,
    "version_key" TEXT NOT NULL,
    "games_played" INTEGER NOT NULL,
    "correct_answers" INTEGER NOT NULL,
    "assessed_answers" INTEGER NOT NULL,
    "distinct_cards" INTEGER NOT NULL,

    CONSTRAINT "future_sight_stats_pkey" PRIMARY KEY ("user_id","version_key")
);

-- CreateTable
CREATE TABLE "future_sight_bests" (
    "user_id" UUID NOT NULL,
    "version_key" TEXT NOT NULL,
    "run_id" UUID NOT NULL,
    "score" INTEGER NOT NULL,
    "total_penalty" DOUBLE PRECISION NOT NULL,
    "completed_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "future_sight_bests_pkey" PRIMARY KEY ("user_id","version_key")
);

-- CreateIndex
CREATE INDEX "future_sight_runs_user_id_idx" ON "future_sight_runs"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "future_sight_runs_owner_key_start_request_id_key" ON "future_sight_runs"("owner_key", "start_request_id");

-- CreateIndex
CREATE INDEX "future_sight_results_user_id_version_key_card_id_idx" ON "future_sight_results"("user_id", "version_key", "card_id");

-- CreateIndex
CREATE UNIQUE INDEX "future_sight_bests_run_id_key" ON "future_sight_bests"("run_id");

-- CreateIndex
CREATE INDEX "future_sight_bests_version_key_score_total_penalty_complete_idx" ON "future_sight_bests"("version_key", "score" DESC, "total_penalty", "completed_at", "user_id");

-- AddForeignKey
ALTER TABLE "future_sight_runs" ADD CONSTRAINT "future_sight_runs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_runs" ADD CONSTRAINT "future_sight_runs_version_key_fkey" FOREIGN KEY ("version_key") REFERENCES "future_sight_snapshots"("version_key") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_commands" ADD CONSTRAINT "future_sight_commands_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "future_sight_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_results" ADD CONSTRAINT "future_sight_results_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "future_sight_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_results" ADD CONSTRAINT "future_sight_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_stats" ADD CONSTRAINT "future_sight_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_bests" ADD CONSTRAINT "future_sight_bests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "future_sight_bests" ADD CONSTRAINT "future_sight_bests_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "future_sight_results"("run_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Only active runs participate in the owner uniqueness constraint.
CREATE UNIQUE INDEX "future_sight_runs_one_active_per_owner"
ON "future_sight_runs" ("owner_key") WHERE "status" = 'active';
