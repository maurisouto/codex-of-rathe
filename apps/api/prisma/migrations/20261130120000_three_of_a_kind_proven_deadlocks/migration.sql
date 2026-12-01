-- Proven global deadlocks per Three of a Kind result and per player (master prompt §34).
ALTER TABLE "three_of_a_kind_results"
  ADD COLUMN "proven_deadlocks" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT "three_of_a_kind_results_proven_deadlocks_check" CHECK ("proven_deadlocks" >= 0);

ALTER TABLE "three_of_a_kind_stats"
  ADD COLUMN "total_proven_deadlocks" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT "three_of_a_kind_stats_proven_deadlocks_check" CHECK ("total_proven_deadlocks" >= 0);
