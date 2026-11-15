import type { TheoryBadgeV1, TheoryBadgeEdgeV1 } from "../contracts/theory-badge-graph.v1";
import { V2_MECHANISMS, V2_SOURCES } from "../physics-glyphs/scenario-v2-catalog";

// These are explanatory contexts, not new laws, numerical operators or evidence gates.
const families = [
  ["spring.elastic_restoration", "physics.atomic.electromagnetic_molecular_binding_context"],
  ["electrostatic.polarization_attraction", "physics.atomic.electromagnetic_molecular_binding_context"],
  ["optical.material_response", "physics.radiation.mode_context"],
] as const;
export const PHYSICS_GLYPH_V2_BADGES: TheoryBadgeV1[] = families.map(([concept]) => {
  const d = V2_MECHANISMS[concept], id = d.badgeIds.find(id => id.startsWith("physics.glyph."))!;
  return {
    id, title: d.title, plainMeaning: d.explanation,
    whyItMatters: "Keeps a qualitative glyph explanation tied to its declared applicability and missing inputs.",
    subjects: [d.domain, "qualitative_presentation"], level: "model", status: "canonical_reference",
    simulationOwners: ["physics_glyph_workspace"], equationFamilies: [], tags: ["context_only", "no_calculation", d.domain],
    equations: [], units: [], calculatorPayloads: [],
    assumptions: [d.boundary, ...d.counterexamples.map(c => `Counterexample excluded: ${c}`),
      "Inputs and reference frame are declared per scene; no measurement, numeric uncertainty or material response is inferred.",
      "Cross-scale connections are explanatory context or model approximations; no microscopic reduction is executed."],
    sourceRefs: d.sourceIds.map(source => ({ kind: "literature_ref", id: V2_SOURCES[source].url, note: V2_SOURCES[source].title })),
    hintKeys: { subjects: [d.domain], symbols: [], unitSignatures: [], repoPaths: ["shared/physics-glyphs/scenario-v2-catalog.ts"], equationFamilies: [], simulationOwners: ["physics_glyph_workspace"] },
    claimBoundary: { diagnosticOnly: true, doesValidateNHM2: false, validationClaimAllowed: false, physicalMechanismClaimAllowed: false, promotionAllowed: false },
  };
});
export const PHYSICS_GLYPH_V2_EDGES: TheoryBadgeEdgeV1[] = families.map(([concept, parent]) => ({
  id: `glyph_v2_${concept.replaceAll(".", "_")}_context`, from: parent,
  to: V2_MECHANISMS[concept].badgeIds.find(id => id.startsWith("physics.glyph."))!, relation: "documents",
  label: "Canonical parent context for a bounded qualitative explanation.",
  claimBoundaryNote: "Not a derivation, scientific evaluation, calculation or empirical evidence; scene-specific assumptions and applicability remain required.",
}));
