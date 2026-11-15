import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
import { canonicalScientificHash } from "./evidence-hash";

/** Keep exact legacy record replay without importing an atomic model into the generic contract. */
export function physicsGenerationHash(value: unknown, version?: "legacy-record.v1" | "canonical-scientific.v1") {
  if (version === "canonical-scientific.v1") return canonicalScientificHash(value);
  const text = JSON.stringify(value, (_key, v) => v && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v);
  return bytesToHex(sha256(new TextEncoder().encode(text)));
}
