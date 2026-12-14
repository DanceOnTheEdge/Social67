import { parsePolicy } from "@/lib/policies/markdown";

import { PRIVACY_2026_12_13, PRIVACY_2026_12_14, PRIVACY_2026_12_14_V3 } from "./privacy";

/**
 * Privacy Policy versions, oldest first (decision 0006). Each stays online at a permanent
 * address, /privacy/<version>; /privacy shows the newest. Since decision 0011 the newest is
 * edited in place (with the owner's approval, and a new `updated` date); older versions are
 * archived as published.
 */
export interface PolicyDocument {
  version: string;
  title: string;
  updated: string;
  body: string;
}

const versions: readonly PolicyDocument[] = [
  PRIVACY_2026_12_13,
  PRIVACY_2026_12_14,
  PRIVACY_2026_12_14_V3,
];

export const currentPolicy = (): PolicyDocument => versions[versions.length - 1];

export const policyVersion = (version: string): PolicyDocument | undefined =>
  versions.find((p) => p.version === version);

export const policyVersions = () => versions.map((p) => p.version);

export const policyBlocks = (doc: PolicyDocument) => parsePolicy(doc.body);
