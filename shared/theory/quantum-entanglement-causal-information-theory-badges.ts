import type {
  TheoryBadgeClaimBoundaryV1,
  TheoryBadgeEdgeV1,
  TheoryBadgeEquationV1,
  TheoryBadgeV1,
} from "../contracts/theory-badge-graph.v1";

const NOTE = "docs/research/quantum-entanglement-causal-information-theory-badges-v1.md";
const BELL = "https://cds.cern.ch/record/111654/files/vol1p195-200_001.pdf";
const CHSH = "doi:10.1103/PhysRevLett.23.880";
const TELEPORT = "https://research.ibm.com/publications/teleporting-an-unknown-quantum-state-via-dual-classical-and-einstein-podolsky-rosen-channels";
const CAUSAL_QFT = "doi:10.1103/5gl8-3j6p";
const ENERGY = "doi:10.1103/PhysRevLett.130.110801";

const boundary: TheoryBadgeClaimBoundaryV1 = {
  diagnosticOnly: false,
  doesValidateNHM2: false,
  validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false,
  promotionAllowed: false,
};

const sources = (ids: string[]): TheoryBadgeV1["sourceRefs"] => [
  { kind: "doc", path: NOTE, note: "Derivation, applicability, and apparatus evidence boundary." },
  ...ids.map((id) => ({ kind: "literature_ref" as const, id, note: "Primary reference for this relation." })),
];

const eq = (
  id: string,
  displayLatex: string,
  inputSymbols: string[],
  outputSymbols: string[],
  role: TheoryBadgeEquationV1["role"] = "law",
  operatorKind: TheoryBadgeEquationV1["operatorKind"] = "noncomputable_reference",
  computableExpression: string | null = null,
): TheoryBadgeEquationV1 => ({
  id, role, displayLatex, inputSymbols, outputSymbols, operatorKind, computableExpression,
});

type BadgeArgs = {
  id: string;
  title: string;
  meaning: string;
  matters: string;
  level: TheoryBadgeV1["level"];
  status?: TheoryBadgeV1["status"];
  family: string;
  subjects: string[];
  tags: string[];
  equations: TheoryBadgeEquationV1[];
  units: TheoryBadgeV1["units"];
  assumptions: string[];
  refs: string[];
  symbols: string[];
  calculatorPayloads?: TheoryBadgeV1["calculatorPayloads"];
};

const make = (args: BadgeArgs): TheoryBadgeV1 => ({
  id: args.id,
  title: args.title,
  plainMeaning: args.meaning,
  whyItMatters: args.matters,
  level: args.level,
  status: args.status ?? "canonical_reference",
  subjects: args.subjects,
  simulationOwners: ["general_physics", "quantum_information"],
  equationFamilies: [args.family],
  tags: args.tags,
  equations: args.equations,
  units: args.units,
  assumptions: args.assumptions,
  calculatorPayloads: args.calculatorPayloads ?? [],
  sourceRefs: sources(args.refs),
  hintKeys: {
    subjects: args.subjects,
    symbols: args.symbols,
    unitSignatures: args.units.map((unit) => unit.dimensionSignature ?? "").filter(Boolean),
    repoPaths: [NOTE],
    equationFamilies: [args.family],
    simulationOwners: ["general_physics", "quantum_information"],
  },
  claimBoundary: boundary,
});

const dimensionless = (symbol: string, quantity: string): TheoryBadgeV1["units"][number] => ({
  symbol, unit: "1", quantity, dimensionSignature: "1",
});

export const QUANTUM_ENTANGLEMENT_CAUSAL_INFORMATION_BADGES: TheoryBadgeV1[] = [
  make({
    id: "quantum.information.bipartite_entanglement",
    title: "Bipartite entanglement and separability",
    meaning: "An entangled joint density operator cannot be written as a convex mixture of product states.",
    matters: "The shared state is a property of the pair, not a definite local state copied to both observers.",
    level: "law", family: "bipartite_entanglement", subjects: ["quantum_entanglement", "joint_state", "density_operator"],
    tags: ["reference", "tensor_product", "not_a_signal"],
    equations: [eq("separable_state_definition", "\\rho_{AB}^{\\rm sep}=\\sum_k p_k\\rho_{A,k}\\otimes\\rho_{B,k}", ["p_k", "rho_Ak", "rho_Bk"], ["rho_AB_sep"], "definition"),
      eq("ideal_singlet", "|\\psi^-\\rangle=(|01\\rangle-|10\\rangle)/\\sqrt{2}", ["basis_0", "basis_1"], ["psi_singlet", "shared_ebit"], "definition"),
      eq("singlet_density_operator", "\\rho_{AB}=|\\psi^-\\rangle\\langle\\psi^-|", ["psi_singlet"], ["rho_AB"], "definition")],
    units: [dimensionless("rho_AB", "joint_density_operator"), { symbol: "shared_ebit", unit: "ebit", quantity: "ideal_singlet_entanglement", dimensionSignature: "1" }],
    assumptions: ["Finite-dimensional bipartite Hilbert space for the displayed separability definition.", "The singlet is an ideal two-qubit illustration, not an apparatus measurement."],
    refs: [BELL], symbols: ["rho_AB", "psi_singlet"],
  }),
  make({
    id: "quantum.information.singlet_joint_statistics",
    title: "Singlet joint spin statistics",
    meaning: "Ideal joint spin outcomes correlate by the angle between two measurement axes, while each local outcome is random.",
    matters: "It separates a predictable pair relation from a controllable bit sent to a distant observer.",
    level: "derived_relation", family: "singlet_born_statistics", subjects: ["quantum_entanglement", "spin_measurement", "joint_probability"],
    tags: ["ideal_singlet", "born_rule", "scalar_calculator"],
    equations: [eq("singlet_joint_probability", "P(s,t|a,b)=\\frac{1-st(a\\cdot b)}{4}", ["s", "t", "dot_ab"], ["P_joint"], "law", "scalar_expression", "P_joint = (1 - s*t*dot_ab)/4"),
      eq("singlet_spin_correlation", "E(a,b)=-a\\cdot b", ["dot_ab"], ["E_ab"], "law", "scalar_expression", "E_ab = -dot_ab")],
    units: [dimensionless("P_joint", "joint_outcome_probability"), dimensionless("E_ab", "spin_correlation"), dimensionless("dot_ab", "axis_dot_product")],
    assumptions: ["Ideal normalized singlet; unit axes; s and t are each +1 or -1; -1 <= dot_ab <= 1.", "The formula is not an empirical Bell result from one pair."],
    refs: [BELL], symbols: ["P_joint", "E_ab", "dot_ab", "s", "t"],
    calculatorPayloads: [{ id: "singlet_joint_probability_payload", expression: "P_joint = (1 - s*t*dot_ab)/4", displayLatex: "P(s,t|a,b)=\\frac{1-st(a\\cdot b)}{4}", preferredAction: "solve_with_steps", targetVariable: "P_joint", setupContext: null }],
  }),
  make({
    id: "quantum.information.local_reduced_state",
    title: "Local reduced state and random marginal",
    meaning: "Partial trace removes the unavailable partner record; either side of an ideal singlet locally has I/2.",
    matters: "Bob's marginal stays fifty-fifty even when Alice can predict his result after learning her own.",
    level: "derived_relation", family: "partial_trace", subjects: ["quantum_entanglement", "reduced_density_matrix", "local_statistics"],
    tags: ["partial_trace", "unconditional_marginal"],
    equations: [eq("singlet_partial_trace", "\\rho_B=\\operatorname{Tr}_A\\rho_{AB}=I_B/2", ["rho_AB"], ["rho_B"], "transform", "noncomputable_reference"),
      eq("singlet_local_probability", "P(B=t|b)=\\sum_sP(s,t|a,b)=1/2", ["P_joint", "b"], ["P_B"], "law"),
      eq("singlet_quantum_mutual_information", "I(A:B)=S(\\rho_A)+S(\\rho_B)-S(\\rho_{AB})=2\\,\\mathrm{bits}", ["rho_A", "rho_B", "rho_AB"], ["I_AB_bits"], "definition")],
    units: [dimensionless("rho_B", "local_density_operator"), dimensionless("P_B", "local_outcome_probability"), { symbol: "I_AB_bits", unit: "bit", quantity: "quantum_mutual_information", dimensionSignature: "1" }],
    assumptions: ["Exactly prepared ideal singlet and complete unconditioned local ensemble.", "A selective remotely labelled subensemble is a different object."],
    refs: [BELL], symbols: ["rho_B", "P_B", "I_AB_bits"],
  }),
  make({
    id: "quantum.information.no_signalling_local_operations",
    title: "No-signalling under local trace-preserving operations",
    meaning: "A local physical operation at Alice cannot change Bob's unconditional reduced state.",
    matters: "This is the operational reason entanglement alone cannot encode a faster-than-light message.",
    level: "law", family: "quantum_no_signalling", subjects: ["quantum_information", "no_signalling", "local_operations"],
    tags: ["CPTP", "unconditional", "spacelike_compatible"],
    equations: [eq("local_cptp_no_signalling", "\\operatorname{Tr}_A[(\\mathcal E_A\\otimes I_B)(\\rho_{AB})]=\\rho_B", ["E_A", "rho_AB", "rho_B"], ["rho_B_after"], "constraint")],
    units: [dimensionless("rho_B_after", "local_density_operator")],
    assumptions: ["E_A is a completely positive trace-preserving local map; Alice and Bob share no signalling interaction during the compared spacelike operations.", "Remote postselection without its outcome label is excluded."],
    refs: [CAUSAL_QFT], symbols: ["E_A", "rho_AB", "rho_B_after"],
  }),
  make({
    id: "quantum.information.bell_chsh_correlation",
    title: "Bell–CHSH correlation bound",
    meaning: "Ideal singlet settings can exceed the local hidden-variable CHSH bound without enabling signalling.",
    matters: "It prevents the explanation from reducing entanglement to merely prewritten matching answers.",
    level: "derived_relation", family: "bell_chsh", subjects: ["quantum_entanglement", "bell_inequality", "correlation_test"],
    tags: ["ensemble_statistic", "not_single_pair_proof"],
    equations: [eq("chsh_combination", "S=E(a,b)+E(a,b')+E(a',b)-E(a',b')", ["E_ab", "E_abp", "E_apb", "E_apbp"], ["S"], "definition", "scalar_expression", "S = E_ab + E_abp + E_apb - E_apbp"),
      eq("chsh_bounds", "|S|_{\\rm LHV}\\leq2,\\quad|S|_{\\rm singlet,max}=2\\sqrt2", ["S", "locality_assumptions", "quantum_settings"], ["CHSH_bound"], "constraint")],
    units: [dimensionless("S", "CHSH_statistic")],
    assumptions: ["Dichotomic outcomes and four registered setting pairs.", "A physical test needs many trials, uncertainty, setting choices, and locality/detection analysis."],
    refs: [BELL, CHSH], symbols: ["S", "E_ab", "E_abp", "E_apb", "E_apbp"],
    calculatorPayloads: [{ id: "chsh_combination_payload", expression: "S = E_ab + E_abp + E_apb - E_apbp", displayLatex: "S=E(a,b)+E(a,b')+E(a',b)-E(a',b')", preferredAction: "solve_with_steps", targetVariable: "S", setupContext: null }],
  }),
  make({
    id: "relativity.causality.metric_light_cone",
    title: "Metric light cone and causal order",
    meaning: "The metric distinguishes locally spacelike separations from future-directed causal signal paths.",
    matters: "A usable comparison signal must lie inside the receiving observer's causal past.",
    level: "law", family: "metric_causal_cone", subjects: ["general_relativity", "light_cone", "causal_signal"],
    tags: ["metric_signature_minus_plus_plus_plus", "not_quantum_gravity"],
    equations: [eq("spacelike_interval", "ds^2=g_{\\mu\\nu}dx^\\mu dx^\\nu>0\\quad(-,+,+,+)", ["g_mu_nu", "dx_mu", "c"], ["spacelike_relation"], "constraint", "tensor_component"),
      eq("causal_future_requirement", "B\\in J^+(A)\\quad\\text{for a causal signal }A\\to B", ["metric", "event_A", "event_B"], ["causal_reachability"], "constraint")],
    units: [{ symbol: "ds2", unit: "m^2", quantity: "spacetime_interval_squared", dimensionSignature: "L^2" }],
    assumptions: ["Metric signature (-,+,+,+), with coordinates expressed consistently in length units.", "Locally c bounds signal propagation; coordinate speeds in curved spacetime require a specified chart.", "No NHM2 causal path is inferred from this reference badge."],
    refs: [CAUSAL_QFT], symbols: ["g_mu_nu", "ds2", "J_plus", "c"],
  }),
  make({
    id: "quantum.field.microcausal_observables",
    title: "Spacelike microcausality in quantum field theory",
    meaning: "Local bosonic observables at spacelike separated regions commute in a causal relativistic field model.",
    matters: "It relates the light-cone boundary to operationally implementable local measurements.",
    level: "law", family: "qft_microcausality", subjects: ["quantum_field_theory", "microcausality", "spacelike_separation"],
    tags: ["local_observables", "measurement_model_scope"],
    equations: [eq("spacelike_local_commutator", "[O_A(x),O_B(y)]=0\\quad\\text{if }x,y\\text{ are spacelike}", ["O_A", "O_B", "spacelike_relation"], ["local_commutator"], "constraint")],
    units: [dimensionless("local_commutator", "operator_commutation_statement")],
    assumptions: ["Local bosonic observables and a relativistically admissible measurement coupling.", "Fermionic fields use graded locality; naive nonlocal projections can violate this measurement-model premise."],
    refs: [CAUSAL_QFT], symbols: ["O_A", "O_B", "local_commutator"],
  }),
  make({
    id: "quantum.information.classical_comparison_channel",
    title: "Causal comparison of observer records",
    meaning: "Correlations become jointly knowable only after settings and outcomes are brought together through a causal channel.",
    matters: "Knowing a conditional state is distinct from Bob receiving a selectable bit from Alice.",
    level: "derived_relation", family: "classical_record_comparison", subjects: ["quantum_information", "classical_communication", "observer_records"],
    tags: ["causal_channel", "timing_receipt_required"],
    equations: [eq("comparison_causal_requirement", "B_{\\rm compare}\\in J^+(A_{\\rm record})", ["event_A_record", "metric", "causal_reachability"], ["comparison_event"], "constraint")],
    units: [{ symbol: "t_compare", unit: "s", quantity: "record_comparison_time", dimensionSignature: "T" }],
    assumptions: ["Timestamped local setting/outcome records and a physically implemented communication path.", "Conditional knowledge after comparison is not an instantaneous signal."],
    refs: [TELEPORT], symbols: ["comparison_event", "t_compare", "record_A", "record_B"],
  }),
  make({
    id: "quantum.information.teleportation_classical_bits",
    title: "Quantum teleportation classical-message dependency",
    meaning: "An ideal unknown qubit can be reconstructed using a shared Bell pair and two classical correction bits.",
    matters: "The receiver cannot obtain the usable chosen quantum state before those bits arrive causally.",
    level: "derived_relation", family: "quantum_teleportation", subjects: ["quantum_teleportation", "classical_communication", "entanglement_resource"],
    tags: ["LOCC", "two_bits", "not_superluminal"],
    equations: [eq("teleportation_resource_identity", "1\\,\\mathrm{ebit}+2\\,\\mathrm{classical\\ bits}\\rightarrow1\\,\\mathrm{qubit}", ["shared_ebit", "classical_bits", "comparison_event", "local_operations"], ["reconstructed_qubit"], "transform")],
    units: [dimensionless("shared_ebit", "entanglement_resource"), dimensionless("classical_bits", "classical_message_bits")],
    assumptions: ["Ideal qubit protocol, previously distributed entanglement, and successful local operations.", "Resource shorthand does not specify communication energy or a particular hardware channel."],
    refs: [TELEPORT], symbols: ["shared_ebit", "classical_bits", "reconstructed_qubit"],
  }),
  make({
    id: "quantum.information.entanglement_energy_accounting",
    title: "Entanglement entropy versus physical energy",
    meaning: "Entanglement entropy is an information measure; physical energy is the Hamiltonian expectation value.",
    matters: "No amount of entanglement alone specifies joules available for work or a stress-energy source.",
    level: "claim_boundary", family: "quantum_energy_accounting", subjects: ["entanglement_entropy", "energy_accounting", "no_free_energy"],
    tags: ["distinct_dimensions", "LOCC_energy_balance", "no_warp_inference"],
    equations: [eq("entanglement_entropy", "S(\\rho_A)=-\\operatorname{Tr}(\\rho_A\\log_2\\rho_A)", ["rho_A"], ["S_ent_bits"], "definition"),
      eq("hamiltonian_energy", "E=\\operatorname{Tr}(\\rho H)", ["rho", "H"], ["E_J"], "definition")],
    units: [{ symbol: "S_ent_bits", unit: "bit", quantity: "entanglement_entropy", dimensionSignature: "1" }, { symbol: "E_J", unit: "J", quantity: "physical_energy", dimensionSignature: "M L^2 T^-2" }],
    assumptions: ["Entropy formula applies to one reduced subsystem of a pure bipartite state; mixed-state entanglement needs another measure.", "Hamiltonian, reference zero, interactions, preparation, and apparatus work are specified before an energy claim.", "Quantum energy teleportation uses local operations and classical communication; it is not free energy or faster-than-light signalling."],
    refs: [ENERGY], symbols: ["S_ent_bits", "E_J", "rho_A", "H"],
  }),
  make({
    id: "quantum.information.apparatus_evidence_gate",
    title: "Entanglement and causal-transport evidence gate",
    meaning: "A named apparatus needs independent state, spacetime, communication, and energy receipts before any transport or energy claim.",
    matters: "Formal equations and graph reachability do not certify a physical implementation.",
    level: "diagnostic_gate", status: "blocked", family: "quantum_causal_evidence_gate", subjects: ["quantum_entanglement", "causal_timing", "physical_evidence"],
    tags: ["blocked", "no_measured_result", "no_NHM2_promotion"],
    equations: [eq("apparatus_gate", "G_{\\rm apparatus}=G_{\\rm state}\\land G_{\\rm timing}\\land G_{\\rm channel}\\land G_{\\rm energy}", ["state_receipt", "timing_receipt", "channel_receipt", "energy_receipt"], ["apparatus_gate_status"], "gate", "gate_status")],
    units: [dimensionless("apparatus_gate_status", "evidence_gate_status")],
    assumptions: ["State verification requires many calibrated complementary-basis trials; one pair is insufficient.", "Spacelike timing, a causal comparison path, and full local energy accounting need independent receipts.", "No such receipt is supplied by the graph; gate stays blocked."],
    refs: [CHSH, TELEPORT, ENERGY], symbols: ["apparatus_gate_status", "state_receipt", "timing_receipt", "energy_receipt"],
  }),
];

const edge = (id: string, from: string, to: string, relation: TheoryBadgeEdgeV1["relation"], label: string, claimBoundaryNote: string): TheoryBadgeEdgeV1 => ({
  id, from, to, relation, label, claimBoundaryNote,
});

export const QUANTUM_ENTANGLEMENT_CAUSAL_INFORMATION_EDGES: TheoryBadgeEdgeV1[] = [
  edge("entanglement_joint_derives_singlet_statistics", "quantum.information.bipartite_entanglement", "quantum.information.singlet_joint_statistics", "specializes", "The singlet supplies a concrete joint state for Born-rule spin statistics.", "Ideal two-qubit result only."),
  edge("spin_axis_context_for_singlet_statistics", "quantum.spin.measurement_axis_boundary", "quantum.information.singlet_joint_statistics", "documents", "A chosen spin axis defines each ideal local measurement.", "Local axis probabilities alone do not certify entanglement."),
  edge("entanglement_derives_reduced_state", "quantum.information.bipartite_entanglement", "quantum.information.local_reduced_state", "derives", "Partial trace maps the joint singlet state to either local marginal.", "The local marginal omits the remote outcome label."),
  edge("singlet_statistics_derives_reduced_marginal", "quantum.information.singlet_joint_statistics", "quantum.information.local_reduced_state", "derives", "Summing either spin outcome leaves a uniform local distribution.", "Joint probability is not a selectable local message."),
  edge("reduced_state_supports_no_signalling", "quantum.information.local_reduced_state", "quantum.information.no_signalling_local_operations", "derives", "Trace-preserving local maps leave the remote unconditional state unchanged.", "Selective conditioning requires the absent outcome label."),
  edge("singlet_statistics_support_chsh", "quantum.information.singlet_joint_statistics", "quantum.information.bell_chsh_correlation", "derives", "Four setting-pair correlations determine the ideal CHSH statistic.", "A measured violation requires an independent ensemble receipt."),
  edge("metric_context_for_microcausality", "relativity.causality.metric_light_cone", "quantum.field.microcausal_observables", "requires", "The metric identifies when two local field regions are spacelike.", "GR causal geometry alone does not derive quantum measurement dynamics."),
  edge("microcausality_documents_no_signalling", "quantum.field.microcausal_observables", "quantum.information.no_signalling_local_operations", "documents", "Relativistically admissible local observables respect spacelike causal independence.", "A naive nonlocal projection is not an admitted local measurement model."),
  edge("light_speed_context_for_metric_cone", "physics.constants.speed_of_light", "relativity.causality.metric_light_cone", "uses_constant", "The local causal cone uses the invariant light speed c.", "Coordinate speed requires a specified chart."),
  edge("adm_metric_context_for_cone", "physics.gr.3p1_decomposition", "relativity.causality.metric_light_cone", "documents", "Lapse, shift, and spatial metric can represent the causal cone in a 3+1 chart.", "No NHM2 causal path or certificate follows."),
  edge("cone_required_for_record_comparison", "relativity.causality.metric_light_cone", "quantum.information.classical_comparison_channel", "requires", "Alice's record must reach the comparison event through a causal channel.", "Correlated records need not arise from Alice-to-Bob propagation."),
  edge("no_signalling_context_for_comparison", "quantum.information.no_signalling_local_operations", "quantum.information.classical_comparison_channel", "documents", "The unconditional local state cannot replace an actual record comparison.", "The classical record is still required."),
  edge("entanglement_required_for_teleportation", "quantum.information.bipartite_entanglement", "quantum.information.teleportation_classical_bits", "requires", "The ideal protocol consumes a previously distributed Bell pair.", "Entanglement alone does not reconstruct the chosen state at Bob."),
  edge("classical_comparison_required_for_teleportation", "quantum.information.classical_comparison_channel", "quantum.information.teleportation_classical_bits", "requires", "Two classical correction bits follow a causal channel.", "Teleportation does not beat the causal message."),
  edge("quantum_energy_documents_energy_distinction", "physics.quantum.energy_frequency", "quantum.information.entanglement_energy_accounting", "documents", "E=h f concerns an identified quantum mode's energy, not entanglement entropy.", "A Bell statistic or ebit is not a joule value."),
  edge("stress_energy_documents_energy_accounting", "physics.gr.stress_energy_conservation", "quantum.information.entanglement_energy_accounting", "documents", "A physical energy claim needs a conserved source and full apparatus account.", "Entanglement does not provide a stress-energy tensor."),
  edge("qcd_pair_documents_singlet_context", "qcd.pair.singlet_triplet_correlation", "quantum.information.singlet_joint_statistics", "documents", "Two-spin singlet angular-momentum algebra overlaps with the ideal Bell-pair example.", "A final-state QCD pair correlation is not an entanglement or Bell receipt."),
  edge("singlet_documents_clock_preparation", "quantum.information.bipartite_entanglement", "clock.yb171.opposite_energy_spin_preparations", "documents", "Distributed entanglement is relevant to the proposed clock encoding.", "No verified clock state or gravitational response is inferred."),
  edge("no_signalling_documents_evidence_gate", "quantum.information.no_signalling_local_operations", "quantum.information.apparatus_evidence_gate", "documents", "An apparatus must check the unconditional local distribution under distant setting changes.", "Theory is not an experimental timing receipt."),
  edge("bell_statistics_documents_evidence_gate", "quantum.information.bell_chsh_correlation", "quantum.information.apparatus_evidence_gate", "documents", "Entanglement claims need a suitable ensemble and uncertainty analysis.", "One anticorrelated pair is insufficient."),
  edge("record_comparison_documents_evidence_gate", "quantum.information.classical_comparison_channel", "quantum.information.apparatus_evidence_gate", "documents", "Timed communication and record identities must be checked.", "A correlation is not a transport claim."),
  edge("energy_accounting_documents_evidence_gate", "quantum.information.entanglement_energy_accounting", "quantum.information.apparatus_evidence_gate", "documents", "The full physical energy ledger is independent of information entropy.", "No free-energy or warp-source inference is admitted."),
  edge("apparatus_gate_blocks_nhm2_promotion", "quantum.information.apparatus_evidence_gate", "nhm2.claim_boundary.diagnostic_only", "blocks", "Reference entanglement equations cannot promote NHM2 claims.", "Existing GR, QEI, and certificate gates remain independently required."),
];
