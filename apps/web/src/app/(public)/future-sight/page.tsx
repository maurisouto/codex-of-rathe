import type { Metadata } from "next";
import { FutureSightPlay } from "@/features/future-sight/play";
export const metadata: Metadata = { title: "Future Sight", description: "Think of a card. We'll read your mind." };
export default function FutureSightPage() { return <FutureSightPlay />; }
