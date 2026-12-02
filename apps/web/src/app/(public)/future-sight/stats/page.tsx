import type { Metadata } from "next";
import { FutureSightRecords } from "@/features/future-sight/records";
export const metadata: Metadata = { title: "Future Sight · Your archive" };
export default function ArchivePage() { return <FutureSightRecords archive />; }
