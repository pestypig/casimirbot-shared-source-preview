import { describe, expect, it } from "vitest";
import { buildDottieVoiceReceipt, hashDottieWitnessText } from "../helix-agent-commentary";

describe("Dottie witness text identity", () => {
  it.each([
    ["", "fnv1a64:cbf29ce484222325"],
    ["hello", "fnv1a64:a430d84680aabd0b"],
    ["🧪 → 🎮", "fnv1a64:85665544aeedf8c9"],
    ["café", "fnv1a64:b538f990e85962dc"],
    ["a".repeat(1000), "fnv1a64:3c835852fbac676d"],
  ])("preserves the existing code-point hash for %s", (text, expected) => {
    expect(hashDottieWitnessText(text)).toBe(expected);
  });

  it("normalizes whitespace and non-text input without coercing objects", () => {
    expect(hashDottieWitnessText(" \nhello\t ")).toBe(hashDottieWitnessText("hello"));
    for (const value of [undefined, null, 123, false, {}, [], "   "]) {
      expect(hashDottieWitnessText(value)).toBe("fnv1a64:cbf29ce484222325");
    }
  });

  it("keeps separate source and clipped speech identities and witness authority", () => {
    const receipt = buildDottieVoiceReceipt({
      source_event_id: "event:witness-hash-test",
      source_text: "a".repeat(1000),
      max_chars: 24,
    });
    expect(receipt.source_text_hash).toBe("fnv1a64:3c835852fbac676d");
    expect(receipt.spoken_text).toBe(`${"a".repeat(21)}...`);
    expect(receipt.spoken_text_hash).toBe(hashDottieWitnessText(receipt.spoken_text));
    expect(receipt.spoken_text_hash).not.toBe(receipt.source_text_hash);
    expect(receipt).toMatchObject({
      spoken: false, assistant_answer: false, raw_reasoning_included: false,
      authority: "witness_only", certainty_parity_ok: true, evidence_parity_ok: true,
      transform: { citation_stripped: false, truncated: true, max_chars: 24 },
      speak_authority: {
        kind: "operator_callout_v1", artifact_ref: "event:witness-hash-test",
        evidence_refs: ["event:witness-hash-test"],
      },
    });
  });
});
