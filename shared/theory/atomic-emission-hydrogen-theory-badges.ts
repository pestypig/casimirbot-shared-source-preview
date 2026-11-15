// math-stage: diagnostic
import type { TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const NOTE = "docs/research/atomic-emission-hydrogen-e1-single-excitation-2026-11-04.md";
const E1 = "scripts/research/atomic_emission/hydrogen_e1_baseline_v1.py";
const E1_RECEIPT = "scripts/research/data/atomic_emission/hydrogen_e1_baseline_receipt_v1.json";
const ONE = "scripts/research/atomic_emission/hydrogen_single_excitation_v1.py";
const ONE_RECEIPT = "scripts/research/data/atomic_emission/hydrogen_single_excitation_receipt_v1.json";

const boundary: TheoryBadgeV1["claimBoundary"] = {
  diagnosticOnly: true, doesValidateNHM2: false, validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false, promotionAllowed: false,
};

const common = {
  subjects: ["atomic_physics", "hydrogen", "electric_dipole_emission", "single_photon"],
  simulationOwners: ["general_physics"],
  equationFamilies: ["hydrogen_E1_single_excitation_v1"],
  tags: ["diagnostic_only", "standard_physics", "2p_to_1s", "spectator_spin"],
  calculatorPayloads: [],
  claimBoundary: boundary,
  sourceRefs: [
    { kind: "doc" as const, path: NOTE },
    { kind: "literature_ref" as const, id: "https://physics.nist.gov/PhysRefData/Handbook/Tables/hydrogentable3_a.htm" },
  ],
};

export const ATOMIC_EMISSION_HYDROGEN_BADGES: TheoryBadgeV1[] = [
  {
    ...common,
    id: "physics.atomic.hydrogen_2p1s_e1_baseline",
    title: "Hydrogen 2p_z to 1s E1 baseline",
    plainMeaning: "Calculates the electric transition dipole and spontaneous rate from normalized reduced-mass Coulomb orbitals.",
    whyItMatters: "Provides an independently checkable atomic-emission input without using a measured lifetime as a fit parameter.",
    level: "model", status: "diagnostic",
    equations: [
      { id: "hydrogen_2p1s_electric_transition_matrix_v1", role: "transform", operatorKind: "noncomputable_reference",
        displayLatex: String.raw`d_{ge}=-e\langle1s|z|2p_z\rangle=-256ea/(243\sqrt2)`, computableExpression: null,
        inputSymbols: ["a_reduced_m", "e_charge_C", "hydrogen_1s_2pz_orbitals"], outputSymbols: ["d_ge_Cm"] },
      { id: "hydrogen_2p1s_E1_rate_v1", role: "law", operatorKind: "noncomputable_reference",
        displayLatex: String.raw`\Gamma=\omega^3|d_{ge}|^2/(3\pi\epsilon_0\hbar c^3)`, computableExpression: null,
        inputSymbols: ["omega_rad_s", "d_ge_Cm", "epsilon0", "hbar", "c"], outputSymbols: ["Gamma_E1_sMinus1"] },
    ],
    units: [
      { symbol: "a_reduced_m", unit: "m", quantity: "reduced_mass_Bohr_radius", dimensionSignature: "L" },
      { symbol: "d_ge_Cm", unit: "C m", quantity: "electric_transition_dipole", dimensionSignature: "I T L" },
      { symbol: "omega_rad_s", unit: "rad s^-1", quantity: "transition_angular_frequency", dimensionSignature: "T^-1" },
      { symbol: "Gamma_E1_sMinus1", unit: "s^-1", quantity: "spontaneous_emission_rate", dimensionSignature: "T^-1" },
    ],
    assumptions: [
      "Neutral hydrogen reduced-mass Coulomb 1s and 2p_z eigenstates, E1 and radiation-zone approximations; spin is a labelled spectator.",
      "Fine/hyperfine and Lamb shifts are omitted. The NIST fine-structure-resolved line is a scoped external comparison, not a fitted input.",
      "The atomic electric transition matrix element is not the electron permanent EDM, magnetic moment or Warsaw coefficient.",
    ],
    sourceRefs: [...common.sourceRefs, { kind: "repo_module", path: E1 }, { kind: "artifact", path: E1_RECEIPT }],
    hintKeys: { subjects: common.subjects, symbols: ["hydrogen_1s_2pz_orbitals", "d_ge_Cm", "Gamma_E1_sMinus1"],
      unitSignatures: ["C m", "s^-1"], repoPaths: [NOTE, E1, E1_RECEIPT],
      equationFamilies: common.equationFamilies, simulationOwners: common.simulationOwners },
  },
  {
    ...common,
    id: "physics.atomic.hydrogen_single_excitation_detection",
    title: "Hydrogen single-excitation radiation and detection model",
    plainMeaning: "Evolves one prepared 2p_z excitation into an E1 photon, conditional atomic recoil and a finite detector gate.",
    whyItMatters: "Separates optical phase cycles from photon counts and connects the E1 rate to one-photon field correlations.",
    level: "model", status: "diagnostic",
    equations: [
      { id: "hydrogen_single_excitation_population_v1", role: "transform", operatorKind: "noncomputable_reference",
        displayLatex: String.raw`P_e(t)=e^{-\Gamma t},\quad P_1(t)=1-e^{-\Gamma t}`, computableExpression: null,
        inputSymbols: ["Gamma_E1_sMinus1", "time_s", "prepared_2pz_one_excitation"], outputSymbols: ["P_e", "P_one_photon"] },
      { id: "hydrogen_one_photon_detector_v1", role: "transform", operatorKind: "noncomputable_reference",
        displayLatex: String.raw`P_{click}=\eta A_\Omega[1-e^{-\Gamma\Delta t}],\quad G^{(2)}=0`, computableExpression: null,
        inputSymbols: ["Gamma_E1_sMinus1", "eta", "A_omega", "gate_duration_s", "one_photon_field"],
        outputSymbols: ["P_click", "G2_zero"] },
    ],
    units: [
      { symbol: "Gamma_E1_sMinus1", unit: "s^-1", quantity: "spontaneous_emission_rate", dimensionSignature: "T^-1" },
      { symbol: "time_s", unit: "s", quantity: "time_since_excitation", dimensionSignature: "T" },
      { symbol: "gate_duration_s", unit: "s", quantity: "detector_gate_duration", dimensionSignature: "T" },
      ...["P_e", "P_one_photon", "P_click", "eta", "A_omega", "G2_zero"].map(symbol => ({ symbol, unit: "1", quantity: "probability_or_normalized_correlation", dimensionSignature: "1" })),
    ],
    assumptions: [
      "One prepared 2p_z excitation; Weisskopf-Wigner Markov decay and radiation-zone dipole field.",
      "Initial atomic center of mass is a specified Gaussian; recoil momentum is opposite the photon direction; detector angular patch and efficiency are declared.",
      "Near field, exact causal front, fine/hyperfine, reabsorption and frequency-dependent detector response are outside this model.",
      "One-photon anti-bunching here does not validate any proposed electron geometry or fifth-dimensional radius.",
    ],
    sourceRefs: [...common.sourceRefs, { kind: "repo_module", path: ONE }, { kind: "artifact", path: ONE_RECEIPT }],
    hintKeys: { subjects: common.subjects, symbols: ["P_one_photon", "P_click", "G2_zero", "Gamma_E1_sMinus1"],
      unitSignatures: ["1", "s^-1"], repoPaths: [NOTE, ONE, ONE_RECEIPT],
      equationFamilies: common.equationFamilies, simulationOwners: common.simulationOwners },
  },
];

export const ATOMIC_EMISSION_HYDROGEN_EDGES: TheoryBadgeEdgeV1[] = [
  { id: "atomic_transition_gap_requires_hydrogen_e1_baseline", from: "physics.atomic.transition_gap_frequency_context",
    to: "physics.atomic.hydrogen_2p1s_e1_baseline", relation: "requires",
    label: "The selected hydrogen energy gap supplies the E1 angular frequency.",
    claimBoundaryNote: "A gap alone does not supply the transition matrix element or prepared excitation." },
  { id: "atomic_probability_specializes_hydrogen_e1_baseline", from: "physics.atomic.spectra.transition_probability_context",
    to: "physics.atomic.hydrogen_2p1s_e1_baseline", relation: "specializes",
    label: "The hydrogen 2p_z to 1s calculation specializes the atomic transition probability context.",
    claimBoundaryNote: "The calculated rate uses a declared Coulomb/E1 state; it does not establish a new particle origin." },
  { id: "hydrogen_e1_rate_derives_single_excitation_detection", from: "physics.atomic.hydrogen_2p1s_e1_baseline",
    to: "physics.atomic.hydrogen_single_excitation_detection", relation: "derives",
    label: "The calculated E1 rate drives the declared one-excitation decay and detector gate operator.",
    claimBoundaryNote: "The detector result remains conditional on geometry, efficiency, field and preparation assumptions." },
  { id: "quantum_field_state_requires_hydrogen_one_photon_model", from: "physics.radiation.quantum_field_state_context",
    to: "physics.atomic.hydrogen_single_excitation_detection", relation: "requires",
    label: "The single-photon sector specializes the radiation quantum-field state context.",
    claimBoundaryNote: "A field-state label does not authenticate a detector count." },
];
