import type { TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";
import { THEORY_MONOMIAL_PROPOSER_VERSION } from "./theory-monomial-proposer";

const PAPER = "https://arxiv.org/abs/cond-mat/9806038";
const NOTE = "docs/research/cross-scale-generative-theory-graph-proposal-20261016.md";
const MODEL = "homogeneous_zero_temperature_contact_gross_pitaevskii";
const STATE = "uniform_repulsive_condensate";
const DOMAIN = "weakly_interacting_bulk_mean_field";
const FRAME = "bulk_rest_frame";

const boundary: TheoryBadgeV1["claimBoundary"] = {
  diagnosticOnly: true, doesValidateNHM2: false, validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false, promotionAllowed: false,
};
const bind = (symbol: string, canonicalQuantityId: string, dimensionSignature: string,
  unit: string, coordinateFrame: string | null = null) => ({
  symbol, canonicalQuantityId, dimensionSignature, unit, coordinateFrame,
});
const m = bind("m", "gp.boson_mass", "M", "kg");
const g = bind("g", "gp.contact_coupling", "M L^5 T^-2", "J m^3");
const n = bind("n", "gp.number_density", "L^-3", "m^-3", FRAME);
const hbar = bind("hbar", "physics.hbar", "M L^2 T^-1", "J s");
const cs2 = bind("cs2", "gp.sound_speed_squared", "L^2 T^-2", "m^2/s^2", FRAME);
const xi2 = bind("xi2", "gp.healing_length_squared", "L^2", "m^2", FRAME);

function badge(args: {
  id: string; title: string; plainMeaning: string; whyItMatters: string;
  equationId: string; displayLatex: string; expression: string;
  inputs: string[]; output: string; bindings: Array<ReturnType<typeof bind>>;
  observableId: string; operationalDefinition: string; family: string;
}): TheoryBadgeV1 {
  const outputBinding = args.bindings.find((item) => item.symbol === args.output)!;
  return {
    id: args.id, title: args.title, plainMeaning: args.plainMeaning, whyItMatters: args.whyItMatters,
    subjects: ["gross_pitaevskii", "dilute_bose_condensate", "cross_scale_congruence"],
    level: "model", status: "project_derived", simulationOwners: ["dilute_bose_gas"],
    equationFamilies: [args.family], tags: ["conditional_mean_field", "generative_pilot", "scalar_calculator"],
    equations: [{
      id: args.equationId, role: "law", displayLatex: args.displayLatex,
      computableExpression: args.expression, operatorKind: "scalar_expression",
      inputSymbols: args.inputs, outputSymbols: [args.output],
      generativeContext: {
        parentModelId: MODEL, stateId: STATE, validityDomainId: DOMAIN,
        canonicalBindings: args.bindings.map((item) => ({ ...item })),
        approximationErrorExpression: null, operatorRef: THEORY_MONOMIAL_PROPOSER_VERSION,
      },
    }],
    units: args.bindings.map((item) => ({ symbol: item.symbol, quantity: item.canonicalQuantityId,
      dimensionSignature: item.dimensionSignature, unit: item.unit })),
    assumptions: [
      "Homogeneous, zero-temperature, repulsively interacting dilute Bose condensate.",
      "One fixed boson species, number density n > 0, coupling g > 0, mass m > 0 and small depletion.",
      "The displayed equality is exact only inside the contact Gross-Pitaevskii mean-field model.",
      "Finite temperature, trap geometry, depletion and response-model corrections remain outside this pilot.",
      `Observable protocol: ${args.operationalDefinition}`,
    ],
    calculatorPayloads: [{ id: `${args.equationId}_payload`, expression: args.expression,
      displayLatex: args.displayLatex, preferredAction: "solve_with_steps", targetVariable: args.output,
      setupContext: null }],
    observables: [{ id: args.observableId, canonicalObservableId: args.observableId,
      symbol: args.output, quantity: args.plainMeaning, mathematicalType: "scalar",
      unit: outputBinding.unit, dimensionSignature: outputBinding.dimensionSignature,
      coordinateFrame: FRAME, operationalDefinitionRef: NOTE,
      responseModelRef: null }],
    sourceRefs: [
      { kind: "literature_ref", id: PAPER, path: PAPER,
        note: "Dalfovo et al., dilute-gas GP mean-field theory and collective response; source is a review, not an experimental receipt." },
      { kind: "doc", path: NOTE, note: "Model convention, cross-equation derivation and independent test plan." },
    ],
    hintKeys: { subjects: ["gross_pitaevskii", "bose_condensate", args.family],
      symbols: args.bindings.map((item) => item.symbol),
      unitSignatures: args.bindings.map((item) => item.dimensionSignature),
      repoPaths: ["shared/theory/gp-cross-scale-congruence-theory-badges.ts", NOTE],
      equationFamilies: [args.family], simulationOwners: ["dilute_bose_gas"] },
    claimBoundary: boundary,
  };
}

/** The derived sound/healing invariant is deliberately absent; the proposer must discover it. */
export const GP_CROSS_SCALE_CONGRUENCE_BADGES: TheoryBadgeV1[] = [
  badge({
    id: "gp.bulk.long_wavelength_sound_speed", title: "GP bulk sound speed",
    plainMeaning: "Squared long-wavelength sound speed of a uniform contact-interacting condensate.",
    whyItMatters: "Connects the contact coupling and density to collective propagation.",
    equationId: "gp_bulk_sound_speed_squared", displayLatex: "c_s^2=gn/m",
    expression: "cs2 = g*n/m", inputs: ["g", "n", "m"], output: "cs2",
    bindings: [g, n, m, cs2], family: "gp_bulk_sound",
    observableId: "gp.observable.long_wavelength_sound_speed_squared",
    operationalDefinition: "Infer the long-wavelength slope of a measured excitation or sound-propagation spectrum, then square it.",
  }),
  badge({
    id: "gp.bulk.healing_length", title: "GP bulk healing length",
    plainMeaning: "Squared healing length under the conventional GP factor-of-two definition.",
    whyItMatters: "Connects quantum gradient energy to density recovery around a disturbance.",
    equationId: "gp_bulk_healing_length_squared", displayLatex: "\\xi^2=\\hbar^2/(2mgn)",
    expression: "xi2 = hbar^2/(2*m*g*n)", inputs: ["hbar", "m", "g", "n"], output: "xi2",
    bindings: [hbar, m, g, n, xi2], family: "gp_healing_length",
    observableId: "gp.observable.healing_length_squared",
    operationalDefinition: "Infer a length from a resolved defect or boundary recovery profile under a separately calibrated response model, then square it.",
  }),
];

export const GP_CROSS_SCALE_CONGRUENCE_EDGES: TheoryBadgeEdgeV1[] = [
  {
    id: "bose_degeneracy_context_to_gp_sound", from: "low_temp.bose.phase_space_density_threshold",
    to: "gp.bulk.long_wavelength_sound_speed", relation: "documents",
    label: "Bose-degeneracy context for the dilute-gas GP sound branch.",
    claimBoundaryNote: "The ideal-gas threshold does not derive the interacting GP sound equation.",
  },
  {
    id: "bose_degeneracy_context_to_gp_healing", from: "low_temp.bose.phase_space_density_threshold",
    to: "gp.bulk.healing_length", relation: "documents",
    label: "Bose-degeneracy context for the dilute-gas GP healing branch.",
    claimBoundaryNote: "The ideal-gas threshold does not derive the interacting GP healing equation.",
  },
];
