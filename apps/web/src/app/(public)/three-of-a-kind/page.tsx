import type { Metadata } from "next";
import { ThreeOfAKindPlay } from "@/features/three-of-a-kind/play";
export const metadata: Metadata = { title: "Three of a Kind", description: "Find the cards. Complete the grid." };
export default function ThreeOfAKindPage() { return <ThreeOfAKindPlay />; }
