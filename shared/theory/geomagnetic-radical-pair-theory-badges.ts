import type { TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const NOTE = "docs/research/geomagnetism-flies-radical-pair-toy-receipt-2026-10-16.md";
const OPERATOR = "scripts/research/radical_pair_spin_yield_v1.py";
const NIST = "https://physics.nist.gov/cuu/pdf/all.pdf";
const RADICAL_PAIR_EXPERIMENT = "https://www.nature.com/articles/s41467-019-11655-2";
const FLY_CELL = "https://www.nature.com/articles/s41586-023-05735-z";
const FLY_REPLICATION = "https://pmc.ncbi.nlm.nih.gov/articles/PMC10432270/";

const boundary: TheoryBadgeV1["claimBoundary"] = {
  diagnosticOnly: true,
  doesValidateNHM2: false,
  validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false,
  promotionAllowed: false,
};

export const GEOMAGNETIC_RADICAL_PAIR_BADGES: TheoryBadgeV1[] = [
  {
    id: "biophysics.radical_pair.zeeman_frequency_scale",
    title: "Earth-strength electron Zeeman frequency scale",
    plainMeaning: "A specified field magnitude gives an electron spin frequency scale through g mu_B B / h.",
    whyItMatters: "It lets the spin timescale be compared with a declared radical-pair lifetime without assuming a biological response.",
    subjects: ["radical_pair", "geomagnetic_field", "electron_spin"],
    level: "derived_relation",
    status: "diagnostic",
    simulationOwners: ["general_physics", "biophysics"],
    equationFamilies: ["electron_zeeman_frequency"],
    tags: ["scalar_calculator", "field_scale", "synthetic_context"],
    equations: [{
      id: "electron_zeeman_frequency", role: "law", operatorKind: "scalar_expression",
      displayLatex: "f_Z=g\\mu_B B/h", computableExpression: "f_Z = g*mu_B*B/h",
      inputSymbols: ["g", "mu_B", "B", "h"], outputSymbols: ["f_Z"],
      generativeContext: {
        parentModelId: "nonrelativistic_electron_spin_zeeman",
        stateId: "specified_single_unpaired_electron_spin",
        validityDomainId: "weak_static_field_with_specified_g_and_field_magnitude",
        canonicalBindings: [
          { symbol: "g", canonicalQuantityId: "electron.g_factor_magnitude", dimensionSignature: "1", unit: "1", coordinateFrame: null },
          { symbol: "mu_B", canonicalQuantityId: "constant.bohr_magneton", dimensionSignature: "M L^2 T^-2 B^-1", unit: "J/T", coordinateFrame: null },
          { symbol: "B", canonicalQuantityId: "local.magnetic_field_magnitude", dimensionSignature: "B", unit: "T", coordinateFrame: "local_laboratory" },
          { symbol: "h", canonicalQuantityId: "constant.planck_constant", dimensionSignature: "M L^2 T^-1", unit: "J s", coordinateFrame: null },
          { symbol: "f_Z", canonicalQuantityId: "electron.zeeman_frequency_scale", dimensionSignature: "T^-1", unit: "Hz", coordinateFrame: "local_laboratory" },
        ],
        approximationErrorExpression: "Molecular g anisotropy and other spin couplings omitted; no fly parameter uncertainty assigned.",
        operatorRef: null,
      },
    }],
    units: [
      { symbol: "B", unit: "T", quantity: "magnetic_field_magnitude", dimensionSignature: "B" },
      { symbol: "mu_B", unit: "J/T", quantity: "bohr_magneton", dimensionSignature: "M L^2 T^-2 B^-1" },
      { symbol: "h", unit: "J s", quantity: "planck_constant", dimensionSignature: "M L^2 T^-1" },
      { symbol: "g", unit: "1", quantity: "electron_g_factor_magnitude", dimensionSignature: "1" },
      { symbol: "f_Z", unit: "Hz", quantity: "electron_zeeman_frequency_scale", dimensionSignature: "T^-1" },
    ],
    assumptions: ["B is a field magnitude in tesla, g is specified, mu_B is in J/T, and h is in J s.", "The frequency is not a radical-pair singlet-triplet conversion rate."],
    calculatorPayloads: [{ id: "electron_zeeman_frequency_payload", expression: "f_Z = g*mu_B*B/h", displayLatex: "f_Z=g\\mu_B B/h", preferredAction: "solve_with_steps", targetVariable: "f_Z", setupContext: null }],
    sourceRefs: [{ kind: "doc", path: NOTE }, { kind: "literature_ref", id: NIST }],
    hintKeys: { subjects: ["radical_pair", "geomagnetic_field"], symbols: ["f_Z", "B"], unitSignatures: ["T^-1", "B"], repoPaths: [NOTE], equationFamilies: ["electron_zeeman_frequency"], simulationOwners: ["biophysics"] },
    claimBoundary: boundary,
  },
  {
    id: "biophysics.radical_pair.synthetic_singlet_yield",
    title: "Synthetic two-electron radical-pair singlet yield",
    plainMeaning: "A versioned spin Hamiltonian and equal-rate reaction model map field, angle, hyperfine tensor, and lifetime to a singlet product fraction.",
    whyItMatters: "It gives a reproducible phase-to-chemistry calculation and explicit zero-field and isotropic controls.",
    subjects: ["radical_pair", "spin_chemistry", "geomagnetic_field"],
    level: "model", status: "diagnostic",
    simulationOwners: ["biophysics"], equationFamilies: ["radical_pair_singlet_yield"],
    tags: ["synthetic", "versioned_operator", "not_fly_measurement"],
    equations: [{
      id: "equal_rate_singlet_yield", role: "definition", operatorKind: "noncomputable_reference",
      displayLatex: "Y_S=k\\int_0^\\infty e^{-kt}\\operatorname{Tr}(P_S U(t)\\rho_0 U^\\dagger(t))\\,dt",
      inputSymbols: ["B", "theta", "A_x", "A_y", "A_z", "tau"], outputSymbols: ["Y_S"],
      generativeContext: {
        parentModelId: "two_electron_one_spin_half_nucleus_equal_rate_radical_pair",
        stateId: "electron_singlet_unpolarized_nucleus",
        validityDomainId: "nonrelativistic_fixed_molecular_frame_no_relaxation_equal_reaction_rates",
        canonicalBindings: [
          { symbol: "B", canonicalQuantityId: "local.magnetic_field_magnitude", dimensionSignature: "B", unit: "uT", coordinateFrame: "molecular_hyperfine_principal_axes" },
          { symbol: "theta", canonicalQuantityId: "local.field_angle_to_hyperfine_z", dimensionSignature: "1", unit: "degree", coordinateFrame: "molecular_hyperfine_principal_axes" },
          ...["A_x", "A_y", "A_z"].map((symbol) => ({ symbol, canonicalQuantityId: `model.hyperfine_${symbol.slice(-1).toLowerCase()}`, dimensionSignature: "T^-1", unit: "MHz", coordinateFrame: "molecular_hyperfine_principal_axes" })),
          { symbol: "tau", canonicalQuantityId: "model.radical_pair_lifetime", dimensionSignature: "T", unit: "us", coordinateFrame: null },
          { symbol: "Y_S", canonicalQuantityId: "model.singlet_product_fraction", dimensionSignature: "1", unit: "1", coordinateFrame: "molecular_hyperfine_principal_axes" },
        ],
        approximationErrorExpression: "Exchange, dipolar coupling, spin relaxation, orientational disorder, and molecular g anisotropy omitted; no empirical error bound.",
        operatorRef: `${OPERATOR}#radical_pair_spin_yield/v1`,
      },
    }],
    units: [
      { symbol: "B", unit: "uT", quantity: "magnetic_field_magnitude", dimensionSignature: "B" },
      { symbol: "theta", unit: "degree", quantity: "field_angle", dimensionSignature: "1" },
      { symbol: "A_x,A_y,A_z", unit: "MHz", quantity: "hyperfine_principal_frequencies", dimensionSignature: "T^-1" },
      { symbol: "tau", unit: "us", quantity: "equal_rate_lifetime", dimensionSignature: "T" },
      { symbol: "Y_S", unit: "1", quantity: "synthetic_singlet_product_fraction", dimensionSignature: "1" },
    ],
    assumptions: ["Two distinguishable electron spins and one spin-1/2 nucleus; singlet electron preparation and maximally mixed nucleus.", "Equal singlet and triplet reaction rates; no exchange, dipolar coupling, relaxation, or fly transduction model.", "The illustrative hyperfine constants are not measured fly constants."],
    calculatorPayloads: [],
    sourceRefs: [{ kind: "doc", path: NOTE }, { kind: "repo_module", path: OPERATOR }, { kind: "literature_ref", id: RADICAL_PAIR_EXPERIMENT }],
    hintKeys: { subjects: ["radical_pair", "spin_chemistry"], symbols: ["Y_S", "B", "theta"], unitSignatures: ["1", "B"], repoPaths: [NOTE, OPERATOR], equationFamilies: ["radical_pair_singlet_yield"], simulationOwners: ["biophysics"] },
    claimBoundary: boundary,
  },
  {
    id: "biophysics.radical_pair.fly_response_evidence_gate",
    title: "Fly radical-pair response evidence gate",
    plainMeaning: "A synthetic chemical yield becomes a fly-level prediction only after molecule, lifetime, orientation, and independent response data are fixed.",
    whyItMatters: "It prevents a model contrast from being presented as an observed wellbeing or communication effect.",
    subjects: ["fly_magnetoreception", "radical_pair", "behavioral_validation"],
    level: "diagnostic_gate", status: "blocked",
    simulationOwners: ["biophysics"], equationFamilies: ["radical_pair_fly_evidence_gate"],
    tags: ["blocked", "measurement_required", "no_communication_claim"],
    equations: [{ id: "fly_response_gate", role: "gate", operatorKind: "gate_status", displayLatex: "G_{fly}=G_{molecule}\\land G_{spin}\\land G_{transduction}\\land G_{holdout}", inputSymbols: ["molecule_receipt", "spin_receipt", "transduction_receipt", "holdout_receipt"], outputSymbols: ["fly_gate_status"] }],
    units: [{ symbol: "fly_gate_status", unit: "1", quantity: "evidence_gate_status", dimensionSignature: "1" }],
    assumptions: ["Molecular identity, couplings, lifetime, and orientation distribution must be measured or independently bounded.", "A blinded held-out field and light condition must test a specified neuronal or behavioral endpoint.", "No fly communication, wellbeing, or neutrino bridge is inferred by the synthetic spin calculation."],
    calculatorPayloads: [],
    sourceRefs: [{ kind: "doc", path: NOTE }, { kind: "literature_ref", id: FLY_CELL }, { kind: "literature_ref", id: FLY_REPLICATION }],
    hintKeys: { subjects: ["fly_magnetoreception", "radical_pair"], symbols: ["fly_gate_status"], unitSignatures: ["1"], repoPaths: [NOTE], equationFamilies: ["radical_pair_fly_evidence_gate"], simulationOwners: ["biophysics"] },
    claimBoundary: boundary,
  },
];

export const GEOMAGNETIC_RADICAL_PAIR_EDGES: TheoryBadgeEdgeV1[] = [
  { id: "quantum_energy_documents_zeeman_scale", from: "physics.quantum.energy_frequency", to: "biophysics.radical_pair.zeeman_frequency_scale", relation: "documents", label: "E=h f converts a specified Zeeman splitting to a frequency scale.", claimBoundaryNote: "An energy-frequency identity does not establish a prepared radical pair." },
  { id: "singlet_documents_radical_pair_initial_state", from: "quantum.information.bipartite_entanglement", to: "biophysics.radical_pair.synthetic_singlet_yield", relation: "documents", label: "The ideal electron singlet defines the synthetic initial spin state.", claimBoundaryNote: "Formal singlet preparation does not establish a fly radical identity or entanglement receipt." },
  { id: "zeeman_required_for_synthetic_spin_yield", from: "biophysics.radical_pair.zeeman_frequency_scale", to: "biophysics.radical_pair.synthetic_singlet_yield", relation: "requires", label: "The same specified field and electron g factor set the Zeeman term in the spin operator.", claimBoundaryNote: "The scalar frequency alone does not determine the reaction yield; hyperfine coupling and lifetime are required." },
  { id: "synthetic_yield_checks_fly_evidence_gate", from: "biophysics.radical_pair.synthetic_singlet_yield", to: "biophysics.radical_pair.fly_response_evidence_gate", relation: "diagnostic_checks", label: "The synthetic contrast defines a candidate chemical quantity for an independent fly test.", claimBoundaryNote: "The evidence gate remains blocked without molecular and fly response receipts." },
];
