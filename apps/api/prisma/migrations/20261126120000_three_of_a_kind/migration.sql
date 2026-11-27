CREATE TABLE "three_of_a_kind_catalog_snapshots" (
    "catalog_hash" TEXT NOT NULL,
    "package_version" TEXT NOT NULL,
    "adapter_version" INTEGER NOT NULL,
    "variants" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "three_of_a_kind_catalog_snapshots_pkey" PRIMARY KEY ("catalog_hash")
);

CREATE TABLE "three_of_a_kind_grids" (
    "id" UUID NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "difficulty" TEXT NOT NULL,
    "definition" JSONB NOT NULL,
    "catalog_hash" TEXT NOT NULL,
    "constraint_version" INTEGER NOT NULL,
    "generator_version" INTEGER NOT NULL,
    "difficulty_rating" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "last_validated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "three_of_a_kind_grids_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "three_of_a_kind_grids_size_check" CHECK ("size" BETWEEN 3 AND 5),
    CONSTRAINT "three_of_a_kind_grids_difficulty_check" CHECK ("difficulty" IN ('EASY', 'NORMAL', 'HARD', 'EXPERT')),
    CONSTRAINT "three_of_a_kind_grids_status_check" CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'REVALIDATION_REQUIRED')),
    CONSTRAINT "three_of_a_kind_grids_catalog_hash_fkey" FOREIGN KEY ("catalog_hash") REFERENCES "three_of_a_kind_catalog_snapshots"("catalog_hash") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "three_of_a_kind_grids_fingerprint_key" ON "three_of_a_kind_grids"("fingerprint");
CREATE INDEX "three_of_a_kind_grids_size_difficulty_status_idx" ON "three_of_a_kind_grids"("size", "difficulty", "status");

CREATE TABLE "three_of_a_kind_runs" (
    "id" UUID NOT NULL,
    "owner_key" TEXT NOT NULL,
    "user_id" UUID,
    "grid_id" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "state" JSONB NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "started_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "three_of_a_kind_runs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "three_of_a_kind_runs_revision_check" CHECK ("revision" >= 0),
    CONSTRAINT "three_of_a_kind_runs_status_check" CHECK ("status" IN ('ACTIVE', 'WON', 'LOST', 'ABANDONED')),
    CONSTRAINT "three_of_a_kind_runs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "three_of_a_kind_runs_grid_id_fkey" FOREIGN KEY ("grid_id") REFERENCES "three_of_a_kind_grids"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "three_of_a_kind_runs_owner_key_status_started_at_idx" ON "three_of_a_kind_runs"("owner_key", "status", "started_at");
CREATE INDEX "three_of_a_kind_runs_user_id_started_at_idx" ON "three_of_a_kind_runs"("user_id", "started_at");
CREATE UNIQUE INDEX "three_of_a_kind_runs_one_active_per_owner" ON "three_of_a_kind_runs"("owner_key") WHERE "status" = 'ACTIVE';
CREATE UNIQUE INDEX "three_of_a_kind_runs_owner_grid_key" ON "three_of_a_kind_runs"("owner_key", "grid_id");

CREATE TABLE "three_of_a_kind_commands" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "request_id" TEXT NOT NULL,
    "payload_hash" TEXT NOT NULL,
    "response" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "three_of_a_kind_commands_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "three_of_a_kind_commands_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "three_of_a_kind_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "three_of_a_kind_commands_run_id_request_id_key" ON "three_of_a_kind_commands"("run_id", "request_id");
CREATE INDEX "three_of_a_kind_commands_created_at_idx" ON "three_of_a_kind_commands"("created_at");

CREATE TABLE "three_of_a_kind_events" (
    "id" UUID NOT NULL,
    "run_id" UUID NOT NULL,
    "sequence" INTEGER NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "elapsed_ms" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "three_of_a_kind_events_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "three_of_a_kind_events_sequence_check" CHECK ("sequence" >= 0),
    CONSTRAINT "three_of_a_kind_events_elapsed_check" CHECK ("elapsed_ms" >= 0),
    CONSTRAINT "three_of_a_kind_events_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "three_of_a_kind_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "three_of_a_kind_events_run_id_sequence_key" ON "three_of_a_kind_events"("run_id", "sequence");
CREATE INDEX "three_of_a_kind_events_run_id_elapsed_ms_idx" ON "three_of_a_kind_events"("run_id", "elapsed_ms");

CREATE TABLE "three_of_a_kind_results" (
    "run_id" UUID NOT NULL,
    "owner_key" TEXT NOT NULL,
    "user_id" UUID,
    "board_size" INTEGER NOT NULL,
    "difficulty" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "final_score" INTEGER NOT NULL,
    "max_score" INTEGER NOT NULL,
    "elapsed_ms" BIGINT NOT NULL,
    "completed_cells" INTEGER NOT NULL,
    "errors" INTEGER NOT NULL,
    "corrections" INTEGER NOT NULL,
    "perfect_grid" BOOLEAN NOT NULL,
    "ranked" BOOLEAN NOT NULL DEFAULT false,
    "result_snapshot" JSONB NOT NULL,
    "completed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "three_of_a_kind_results_pkey" PRIMARY KEY ("run_id"),
    CONSTRAINT "three_of_a_kind_results_board_size_check" CHECK ("board_size" BETWEEN 3 AND 5),
    CONSTRAINT "three_of_a_kind_results_difficulty_check" CHECK ("difficulty" IN ('EASY', 'NORMAL', 'HARD', 'EXPERT')),
    CONSTRAINT "three_of_a_kind_results_outcome_check" CHECK ("outcome" IN ('WON', 'LOST', 'ABANDONED')),
    CONSTRAINT "three_of_a_kind_results_score_check" CHECK ("final_score" >= 0 AND "max_score" > 0 AND "final_score" <= "max_score"),
    CONSTRAINT "three_of_a_kind_results_metrics_check" CHECK ("elapsed_ms" >= 0 AND "completed_cells" >= 0 AND "errors" >= 0 AND "corrections" >= 0),
    CONSTRAINT "three_of_a_kind_results_ranked_check" CHECK (NOT "ranked" OR ("user_id" IS NOT NULL AND "outcome" = 'WON')),
    CONSTRAINT "three_of_a_kind_results_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "three_of_a_kind_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "three_of_a_kind_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "tok_results_rank_idx" ON "three_of_a_kind_results"("board_size", "difficulty", "ranked", "final_score", "elapsed_ms");
CREATE INDEX "three_of_a_kind_results_user_id_completed_at_idx" ON "three_of_a_kind_results"("user_id", "completed_at");
CREATE INDEX "three_of_a_kind_results_owner_key_completed_at_idx" ON "three_of_a_kind_results"("owner_key", "completed_at");

CREATE TABLE "three_of_a_kind_stats" (
    "user_id" UUID NOT NULL,
    "games_played" INTEGER NOT NULL DEFAULT 0,
    "victories" INTEGER NOT NULL DEFAULT 0,
    "defeats" INTEGER NOT NULL DEFAULT 0,
    "abandoned" INTEGER NOT NULL DEFAULT 0,
    "perfect_grids" INTEGER NOT NULL DEFAULT 0,
    "total_errors" INTEGER NOT NULL DEFAULT 0,
    "total_corrections" INTEGER NOT NULL DEFAULT 0,
    "last_played_at" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "three_of_a_kind_stats_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "three_of_a_kind_stats_counts_check" CHECK ("games_played" >= 0 AND "victories" >= 0 AND "defeats" >= 0 AND "abandoned" >= 0 AND "perfect_grids" >= 0 AND "total_errors" >= 0 AND "total_corrections" >= 0),
    CONSTRAINT "three_of_a_kind_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "three_of_a_kind_bests" (
    "user_id" UUID NOT NULL,
    "board_size" INTEGER NOT NULL,
    "difficulty" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "elapsed_ms" BIGINT NOT NULL,
    "run_id" UUID NOT NULL,
    "scoring_version" INTEGER NOT NULL,
    "achieved_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "three_of_a_kind_bests_pkey" PRIMARY KEY ("user_id", "board_size", "difficulty"),
    CONSTRAINT "three_of_a_kind_bests_board_size_check" CHECK ("board_size" BETWEEN 3 AND 5),
    CONSTRAINT "three_of_a_kind_bests_difficulty_check" CHECK ("difficulty" IN ('EASY', 'NORMAL', 'HARD', 'EXPERT')),
    CONSTRAINT "three_of_a_kind_bests_metrics_check" CHECK ("score" >= 0 AND "elapsed_ms" >= 0 AND "scoring_version" > 0),
    CONSTRAINT "three_of_a_kind_bests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "three_of_a_kind_bests_run_id_fkey" FOREIGN KEY ("run_id") REFERENCES "three_of_a_kind_results"("run_id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "tok_bests_rank_idx" ON "three_of_a_kind_bests"("board_size", "difficulty", "score", "elapsed_ms");
CREATE INDEX "tok_bests_run_idx" ON "three_of_a_kind_bests"("run_id");
