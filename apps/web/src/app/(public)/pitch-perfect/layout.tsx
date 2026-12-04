import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/design/pitch-perfect/icon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/design/pitch-perfect/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function PitchPerfectLayout({ children }: { children: ReactNode }) {
  return children;
}
