import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThreePrototype } from "@/design/three-of-a-kind/prototype";

export const metadata: Metadata = {
  title: "Three of a Kind · Design review",
  robots: { index: false, follow: false },
};

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ThreePrototype />;
}
