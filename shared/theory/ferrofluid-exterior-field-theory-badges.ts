// math-stage: diagnostic
import type { TheoryBadgeClaimBoundaryV1, TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const OPERATOR = "shared/ferrofluid-solar-exterior-field.ts";
const SOLAR_MAP = "shared/solar-magnetic-dipole.ts";
const WHITE_PAPER = "docs/research/star-watcher-ferrofluid-thermal-response-and-quantum-analogy-v1.md";
const AUDIT = "docs/research/star-watcher-ferrofluid-theory-badge-congruence-audit-2026-10-16.md";
const boundary: TheoryBadgeClaimBoundaryV1 = {
  diagnosticOnly: true, doesValidateNHM2: false, validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false, promotionAllowed: false,
};
const refs: TheoryBadgeV1["sourceRefs"] = [
  { kind: "repo_module", path: OPERATOR }, { kind: "repo_module", path: SOLAR_MAP },
  { kind: "doc", path: WHITE_PAPER }, { kind: "doc", path: AUDIT },
];
function badge(input: Pick<TheoryBadgeV1, "id" | "title" | "plainMeaning" | "whyItMatters" | "level" | "status" | "equations" | "units" | "assumptions"> & {
  symbols: string[]; family: string; subjects: string[];
}): TheoryBadgeV1 {
  return {
    ...input, simulationOwners: ["star_watcher", "ferrofluid_lab"],
    equationFamilies: [input.family], tags: ["exterior_field", "diagnostic_only"],
    calculatorPayloads: [], sourceRefs: refs,
    hintKeys: { subjects: input.subjects, symbols: input.symbols,
      unitSignatures: input.units.flatMap(unit => unit.dimensionSignature ? [unit.dimensionSignature] : []),
      repoPaths: [OPERATOR, SOLAR_MAP, WHITE_PAPER, AUDIT],
      equationFamilies: [input.family], simulationOwners: ["star_watcher", "ferrofluid_lab"] },
    claimBoundary: boundary,
  };
}

export const FERROFLUID_EXTERIOR_FIELD_BADGES: TheoryBadgeV1[] = [
  badge({
    id: "physics.magnetostatics.source_free_exterior",
    title: "Source-free exterior magnetostatics",
    plainMeaning: "In a region without free currents, magnetostatic H is curl-free while B remains divergence-free.",
    whyItMatters: "The proposed cross-scale field comparison is restricted to this exterior geometry, away from the solar plasma and magnetic material.",
    level: "first_principle", status: "canonical_reference", family: "source_free_magnetostatics",
    subjects: ["magnetostatics", "magnetic_field", "first_principles"],
    equations: [{ id: "source_free_maxwell", role: "law", displayLatex: "\\nabla\\times\\mathbf H=0,\\quad\\nabla\\cdot\\mathbf B=0", computableExpression: null, operatorKind: "noncomputable_reference", inputSymbols: ["J_free"], outputSymbols: ["source_free_domain"] }],
    units: [{ symbol: "J_free", unit: "A/m^2", quantity: "free_current_density", dimensionSignature: "I L^-2" }],
    assumptions: ["Quasi-static exterior region excludes free current at the scoring sites.", "This does not assert the solar atmosphere or the ferrofluid interior is current-free."],
    symbols: ["H", "B", "J_free", "source_free_domain"],
  }),
  badge({
    id: "physics.magnetostatics.uniform_mu_potential",
    title: "Uniform-permeability scalar-potential limit",
    plainMeaning: "Within a simply connected, source-free region of constant permeability, H=-grad Phi and Phi obeys Laplace's equation.",
    whyItMatters: "It supplies the bounded mathematical common ground for a low-order exterior dipole comparison.",
    level: "derived_relation", status: "project_derived", family: "magnetic_scalar_potential",
    subjects: ["magnetostatics", "Laplace_equation", "exterior_field"],
    equations: [{ id: "laplace_exterior", role: "law", displayLatex: "\\mathbf H=-\\nabla\\Phi,\\quad\\nabla^2\\Phi=0", computableExpression: null, operatorKind: "noncomputable_reference", inputSymbols: ["source_free_domain", "mu_constant"], outputSymbols: ["laplace_exterior"] }],
    units: [],
    assumptions: ["Permeability is approximately constant in the scored region.", "No inference about magnetized ferrofluid interior, currents, or solar dynamo follows."],
    symbols: ["Phi", "mu_constant", "laplace_exterior"],
  }),
  badge({
    id: "lab.ferrofluid.exterior_dipole_kernel",
    title: "Signed exterior dipole kernel",
    plainMeaning: "Evaluate the ideal point-dipole vector geometry outside the core from the frozen solar axis and sensor position.",
    whyItMatters: "One training-only amplitude fit can then be scored against untouched full vector measurements.",
    level: "model", status: "diagnostic", family: "signed_exterior_dipole_kernel",
    subjects: ["ferrofluid", "magnetic_field", "solar_analogue"],
    equations: [{ id: "signed_dipole_kernel", role: "definition", displayLatex: "\\mathbf b_1(\\mathbf r;\\hat{\\mathbf n})=[3(\\hat{\\mathbf n}\\cdot\\hat{\\mathbf r})\\hat{\\mathbf r}-\\hat{\\mathbf n}]/r^3", computableExpression: null, operatorKind: "field_sample", inputSymbols: ["laplace_exterior", "n_lab", "x_h"], outputSymbols: ["b_1"] }],
    units: [{ symbol: "b_1", unit: "m^-3", quantity: "unit_axis_dipole_geometry_kernel", dimensionSignature: "L^-3" }],
    assumptions: ["All scored sites are outside a declared exclusion radius around the physical magnet.", "The point-dipole kernel is a model, not a near-field solution for a finite magnet, lift coil, or ferrofluid."],
    symbols: ["b_1", "n_lab", "x_h"],
  }),
  badge({
    id: "lab.ferrofluid.exterior_field_evidence_gate",
    title: "Exterior-field comparison receipt gate",
    plainMeaning: "Locate a reproducible held-out vector score only after source bytes, calibration, frame and uncertainty have independent admission.",
    whyItMatters: "A deterministic calculation from caller declarations must remain provisional until the exact solar and laboratory streams are verified.",
    level: "diagnostic_gate", status: "blocked", family: "exterior_field_evidence_closure",
    subjects: ["ferrofluid", "solar_analogue", "evidence", "measurement"],
    equations: [{ id: "field_receipt_gate", role: "gate", displayLatex: "G_{field}=G_{source}\\land G_{frame}\\land G_{cal}\\land G_{holdout}\\land G_{cov}", computableExpression: null, operatorKind: "gate_status", inputSymbols: ["E_B", "source_receipt", "frame_receipt", "calibration_receipt", "holdout_receipt", "covariance_receipt"], outputSymbols: ["field_evidence_gate"] }],
    units: [{ symbol: "E_B", unit: "1", quantity: "held_out_normalized_vector_error", dimensionSignature: "1" }],
    assumptions: ["No authenticated synchronized untethered laboratory run is registered.", "The current scorer omits solar-map, frame, background and model-discrepancy covariance; an optional second-state score still needs independently verified run identity.", "A field score cannot establish solar dynamo, shape, thermal, or quantum-spin mechanisms."],
    symbols: ["E_B", "field_evidence_gate"],
  }),
];

export const FERROFLUID_EXTERIOR_FIELD_EDGES: TheoryBadgeEdgeV1[] = [
  { id: "exterior_potential_from_source_free", from: "physics.magnetostatics.source_free_exterior", to: "physics.magnetostatics.uniform_mu_potential", relation: "derives", label: "Source-free Maxwell equations and constant permeability allow an exterior scalar potential.", claimBoundaryNote: "The conditions are local to the scored exterior region." },
  { id: "exterior_kernel_uses_potential", from: "physics.magnetostatics.uniform_mu_potential", to: "lab.ferrofluid.exterior_dipole_kernel", relation: "approximates", label: "A low-order dipole is one solution family of the exterior potential equation.", claimBoundaryNote: "Finite source and near-field discrepancies remain model error." },
  { id: "exterior_kernel_uses_frozen_axis", from: "lab.ferrofluid.star_watcher_target", to: "lab.ferrofluid.exterior_dipole_kernel", relation: "requires", label: "The dipole kernel uses the frozen signed solar axis in the laboratory frame.", claimBoundaryNote: "This transfers a geometric target, not solar field amplitude." },
  { id: "exterior_score_uses_kernel", from: "lab.ferrofluid.exterior_dipole_kernel", to: "lab.ferrofluid.solar_field_comparison", relation: "requires", label: "The held-out residual uses the signed exterior dipole kernel.", claimBoundaryNote: "The fit amplitude is determined on training sites only." },
  { id: "exterior_evidence_checks_score", from: "lab.ferrofluid.solar_field_comparison", to: "lab.ferrofluid.exterior_field_evidence_gate", relation: "diagnostic_checks", label: "A computed residual is an input to source, calibration, split and covariance admission.", claimBoundaryNote: "The gate remains blocked without independently verified input bytes and error budget." },
];
