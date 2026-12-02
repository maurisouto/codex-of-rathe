import type { Metadata } from "next";
import { FutureSightRecords } from "@/features/future-sight/records";
export const metadata: Metadata = { title: "Future Sight · Leaderboard" };
export default function LeaderboardPage() { return <FutureSightRecords />; }
