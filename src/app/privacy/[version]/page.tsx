import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { policyVersion, policyVersions } from "@/content/policies";

import { PolicyView } from "../policy-view";

/** Every published version keeps its own permanent address; any other address is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return policyVersions().map((version) => ({ version }));
}

export async function generateMetadata({
  params,
}: PageProps<"/privacy/[version]">): Promise<Metadata> {
  const { version } = await params;
  const doc = policyVersion(version);
  return {
    title: doc ? `Privacy Policy (${doc.updated}) | Social 67` : "Page not found | Social 67",
    alternates: { canonical: `/privacy/${version}` },
    openGraph: { url: `/privacy/${version}`, title: "Privacy Policy | Social 67" },
  };
}

export default async function Page({ params }: PageProps<"/privacy/[version]">) {
  const doc = policyVersion((await params).version);
  if (!doc) notFound();
  return <PolicyView doc={doc} />;
}
