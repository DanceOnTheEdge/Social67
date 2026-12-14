import type { Metadata } from "next";

import { currentPolicy } from "@/content/policies";

import { PolicyView } from "./policy-view";

const description =
  "What information Social 67 gets when you visit social67.com or come to a Wednesday night, and your choices.";

export const metadata: Metadata = {
  title: "Privacy Policy | Social 67",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { url: "/privacy", title: "Privacy Policy | Social 67", description },
};

export default function Page() {
  return <PolicyView doc={currentPolicy()} />;
}
