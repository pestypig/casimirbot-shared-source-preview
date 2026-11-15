// math-stage: diagnostic
import type { TheoryBadgeClaimBoundaryV1, TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const APPARATUS = "docs/research/star-watcher-untethered-ferrofluid-core-apparatus-plan-v1.md";
const SOLAR_GOAL = "docs/research/star-watcher-ferrofluid-sun-apparatus-goal-v1.md";
const THERMAL = "docs/research/star-watcher-ferrofluid-thermal-response-and-quantum-analogy-v1.md";
const ADAPTER = "docs/research/star-watcher-magnetic-lab-analogue-adapter-v1.md";
const HANDOFF = "shared/ferrofluid-lab-handoff.ts";
const VIDEO_METHOD = "tools/ferrofluid/README.md";
const EXTERIOR_SCORE = "shared/ferrofluid-solar-exterior-field.ts";
const SOURCE_TARGET = "shared/star-watcher-ferrofluid-target.ts";
const SOURCE_TRANSITION = "shared/star-watcher-ferrofluid-transition.ts";
const RESPONSE = "shared/ferrofluid-solar-target-response.ts";
const RUN_RECORD = "server/services/ferrofluid-research/solar-run-retention.ts";
const COIL_FEASIBILITY = "shared/ferrofluid-coil-field-feasibility.ts";
const COIL_HALL_BASIS = "shared/ferrofluid-coil-basis-from-hall.ts";
const SOURCE_TARGET_PACKET = "docs/work-packets/star-watcher-ferrofluid-source-target-bridge-v1.md";
const BOUNDARY: TheoryBadgeClaimBoundaryV1 = {
  diagnosticOnly: true,
  doesValidateNHM2: false,
  validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false,
  promotionAllowed: false,
};

const sourceRefs: TheoryBadgeV1["sourceRefs"] = [
  { kind: "doc", path: APPARATUS, note: "Proposed geometry, force, energy and ordered apparatus gates." },
  { kind: "doc", path: SOLAR_GOAL, note: "Star Watcher canonical source, versioned target, solid/drilled sphere screen and held-out field objective." },
  { kind: "doc", path: THERMAL, note: "Bulk thermal-response estimand and cross-regime claim boundary." },
  { kind: "doc", path: ADAPTER, note: "Exact apparatus/run and solar-target provenance requirements." },
  { kind: "repo_module", path: HANDOFF, note: "Read-only exact-ID profile and historical evidence summaries." },
  { kind: "doc", path: VIDEO_METHOD, note: "Source-hash-matched image-plane contour and QA workflow." },
  { kind: "repo_module", path: EXTERIOR_SCORE, note: "Frozen solar-to-lab transform and provisional held-out exterior vector scorer." },
  { kind: "repo_module", path: SOURCE_TARGET, note: "Source-backed solar l=1 lab target projection and l=2 diagnostic." },
  { kind: "repo_module", path: SOURCE_TRANSITION, note: "Two exact solar l=1 states projected with one frozen lab scale; their field difference is the proposed perturbation." },
  { kind: "repo_module", path: RESPONSE, note: "Caller-declared commanded, Hall and projected-shape baseline/step comparison." },
  { kind: "repo_module", path: RUN_RECORD, note: "Owner-scoped normalized-run custody, optional exact-byte synchronized exporter and bounded source attachments, and exact solar-source rehash; attached file origin and interpretation remain unverified." },
  { kind: "repo_module", path: COIL_FEASIBILITY, note: "Bounded inverse field-basis feasibility, not hardware authority." },
  { kind: "repo_module", path: COIL_HALL_BASIS, note: "Caller-supplied symmetric Hall/current sweeps derive local T/A slopes with curvature, pose, temperature and timing gates; source bytes remain unauthenticated." },
  { kind: "doc", path: SOURCE_TARGET_PACKET, note: "Exact source join, mathematical projection, and remaining lab evidence gates." },
];

const badge = (input: {
  id: string; title: string; plainMeaning: string; whyItMatters: string;
  subjects: string[]; level: TheoryBadgeV1["level"]; status: TheoryBadgeV1["status"];
  family: string; equations: TheoryBadgeV1["equations"]; units: TheoryBadgeV1["units"];
  assumptions: string[]; symbols: string[]; observables?: TheoryBadgeV1["observables"];
  calculatorPayloads?: TheoryBadgeV1["calculatorPayloads"];
}): TheoryBadgeV1 => ({
  id: input.id, title: input.title, plainMeaning: input.plainMeaning,
  whyItMatters: input.whyItMatters, subjects: input.subjects,
  level: input.level, status: input.status,
  simulationOwners: ["star_watcher", "ferrofluid_lab"], equationFamilies: [input.family],
  tags: ["apparatus_bound", "bulk_classical_response", "diagnostic_only"],
  equations: input.equations, units: input.units, assumptions: input.assumptions,
  calculatorPayloads: input.calculatorPayloads ?? [], sourceRefs, observables: input.observables ?? [],
  hintKeys: {
    subjects: input.subjects, symbols: input.symbols,
    unitSignatures: input.units.flatMap(unit => unit.dimensionSignature ? [unit.dimensionSignature] : []),
    repoPaths: [APPARATUS, SOLAR_GOAL, THERMAL, ADAPTER, HANDOFF, VIDEO_METHOD,
      EXTERIOR_SCORE, SOURCE_TARGET, SOURCE_TRANSITION, RESPONSE, RUN_RECORD,
      COIL_FEASIBILITY, SOURCE_TARGET_PACKET],
    equationFamilies: [input.family], simulationOwners: ["star_watcher", "ferrofluid_lab"],
  },
  claimBoundary: BOUNDARY,
});

export const FERROFLUID_THERMAL_APPARATUS_BADGES: TheoryBadgeV1[] = [
  badge({
    id: "lab.ferrofluid.star_watcher_target", title: "Pinned Star Watcher solar target",
    plainMeaning: "Star Watcher owns changing source-identified solar features; each laboratory run or declared segment freezes one exact target and spatial transform.",
    whyItMatters: "A newer solar map cannot silently replace the reference after the ferrofluid response has been observed.",
    subjects: ["star_watcher", "solar_magnetic_field", "ferrofluid", "source_provenance"],
    level: "diagnostic_gate", status: "blocked", family: "ferrofluid_solar_target_binding",
    equations: [{ id: "solar_axis_to_lab_axis", role: "transform", displayLatex: "\\hat{\\mathbf n}_{lab}=R\\mathbf D_C/|\\mathbf D_C|", computableExpression: null, operatorKind: "field_sample", inputSymbols: ["R", "D_C"], outputSymbols: ["n_lab"] }],
    units: [{ symbol: "D_C", unit: "G", quantity: "Carrington_radial_map_equivalent_dipole", dimensionSignature: "M T^-2 I^-1" }, { symbol: "n_lab", unit: "1", quantity: "signed_unit_solar_axis_in_lab_frame", dimensionSignature: "1" }],
    assumptions: ["An exact retained GONG map can yield a provisional target, but none is frozen against an acquired free-core run.", "A frozen target must retain exact bundle/source hashes, time interval, frame, masks, flags, transform and score before the run.", "Solar source time and laboratory playback time are separate clocks."],
    symbols: ["D_C", "R", "n_lab"],
    observables: [{ id: "frozen_solar_l1_lab_axis", canonicalObservableId: "solar_l1_signed_unit_axis_transformed_to_lab", symbol: "n_lab", quantity: "frozen_signed_solar_l1_axis_in_lab_frame", mathematicalType: "vector", unit: "1", dimensionSignature: "1", coordinateFrame: "registered_lab_frame_from_Carrington", operationalDefinitionRef: SOURCE_TARGET, responseModelRef: SOURCE_TARGET }],
  }),
  badge({
    id: "lab.ferrofluid.two_state_dipole_transition",
    title: "Frozen two-state solar dipole field change",
    plainMeaning: "Two separately retained solar radial maps supply a signed l=1 field change. One laboratory amplitude and frame project both states before their exterior vectors are subtracted.",
    whyItMatters: "It makes the proposed coil perturbation correspond to a specified solar change rather than an arbitrary step chosen after seeing the fluid response.",
    subjects: ["star_watcher", "solar_magnetic_field", "ferrofluid", "field_transition"],
    level: "model", status: "diagnostic", family: "ferrofluid_two_state_solar_dipole_projection",
    equations: [{ id: "two_state_exterior_increment", role: "transform",
      displayLatex: "\\Delta\\mathbf B_{lab}(\\mathbf r)=\\frac{B_p}{2}(r_0/r)^3[3(\\mathbf u\\cdot\\hat{\\mathbf r})\\hat{\\mathbf r}-\\mathbf u],\\quad\\mathbf u=R(\\mathbf d_1-\\mathbf d_0)/|\\mathbf d_0|",
      computableExpression: null, operatorKind: "field_sample",
      inputSymbols: ["B_p", "r_0", "r", "R", "d_0", "d_1"],
      outputSymbols: ["Delta_B_lab"] }],
    units: [{ symbol: "d_0", unit: "G", quantity: "baseline_solar_l1_vector", dimensionSignature: "M T^-2 I^-1" },
      { symbol: "d_1", unit: "G", quantity: "step_solar_l1_vector", dimensionSignature: "M T^-2 I^-1" },
      { symbol: "B_p", unit: "T", quantity: "chosen_baseline_lab_pole_field", dimensionSignature: "M T^-2 I^-1" },
      { symbol: "Delta_B_lab", unit: "T", quantity: "proposed_exterior_field_increment", dimensionSignature: "M T^-2 I^-1" }],
    assumptions: ["Both maps are rehashed from exact owner-retained GONG/PFSS bundles; synoptic far-side cells are not simultaneous observations.",
      "The same proper Carrington-to-lab rotation, reference radius, site roles and lab amplitude apply to both states.",
      "The baseline l=1 magnitude is resolved and both states lie below the declared laboratory field ceiling.",
      "This is a source-free exterior geometry proposal, not a solar-to-lab field-strength conversion or a dynamo similarity claim."],
    symbols: ["B_p", "r_0", "r", "R", "d_0", "d_1", "Delta_B_lab"],
  }),
  badge({
    id: "lab.ferrofluid.apparatus_field", title: "Apparatus composite magnetic field",
    plainMeaning: "Separates the measured free core, overhead lift, optional shaping windings and ambient contributions; the stir plate is off for the first free-core goal.",
    whyItMatters: "An exterior Hall vector is a composite measurement; individual sources need independent calibration and pose control.",
    subjects: ["ferrofluid", "magnetic_field", "star_watcher", "apparatus"],
    level: "model", status: "review", family: "ferrofluid_apparatus_field_decomposition",
    equations: [{ id: "lab_field_decomposition", role: "definition", displayLatex: "\\mathbf B_{lab}=\\mathbf B_{core}(q)+\\mathbf B_{lift}(I_{lift})+\\sum_j I_j\\mathbf G_j+\\mathbf B_{ambient}", computableExpression: null, operatorKind: "field_sample", inputSymbols: ["B_core", "q", "B_lift", "I_lift", "I_j", "G_j", "B_ambient"], outputSymbols: ["B_lab"] }],
    units: [{ symbol: "B_lab", unit: "T", quantity: "composite_magnetic_flux_density", dimensionSignature: "M T^-2 I^-1" }],
    assumptions: ["The first free-core goal has the stir plate off; A0 string/plate observations retain a separate profile.", "Superposition is a model to be checked against the intact apparatus as core pose and ferrofluid loading respond.", "Exterior Hall vectors do not directly measure an interior fluid field."],
    symbols: ["B_lab", "B_core", "B_lift", "I_lift", "I_j", "G_j"],
    observables: [{ id: "exterior_hall_vector", canonicalObservableId: "lab_ferrofluid_exterior_composite_B", symbol: "B_ext", quantity: "exterior_composite_magnetic_flux_density", mathematicalType: "vector", unit: "T", dimensionSignature: "M T^-2 I^-1", coordinateFrame: "apparatus_exterior_sensor_frame_unregistered", operationalDefinitionRef: ADAPTER, responseModelRef: null }],
  }),
  badge({
    id: "lab.ferrofluid.hall_derived_coil_basis", title: "Hall-derived local coil field basis",
    plainMeaning: "Use measured negative, zero and positive current/Hall samples at every frozen exterior site to estimate the local field increment per ampere and check curvature.",
    whyItMatters: "A coil's nominal geometry cannot establish its actual vector field in the levitating wet-core apparatus; a measured local basis is the input to bounded field fitting.",
    subjects: ["ferrofluid", "coil", "hall_sensor", "calibration"],
    level: "model", status: "diagnostic", family: "ferrofluid_local_coil_basis_from_hall",
    equations: [{ id: "hall_central_chord", role: "definition", displayLatex: "G_{ia,j}=(B_{ia,j}^{+}-B_{ia,j}^{-})/(I_j^{+}-I_j^{-})", computableExpression: null, operatorKind: "field_sample", inputSymbols: ["B_plus", "B_minus", "I_plus", "I_minus"], outputSymbols: ["G"] }, { id: "hall_midpoint_curvature", role: "residual", displayLatex: "C_{ia,j}=B_{ia,j}^{0}-[B_{ia,j}^{-}+G_{ia,j}(I_j^{0}-I_j^{-})]", computableExpression: null, operatorKind: "residual", inputSymbols: ["B_zero", "B_minus", "G", "I_zero", "I_minus"], outputSymbols: ["C"] }],
    units: [{ symbol: "G", unit: "T/A", quantity: "measured_local_field_slope", dimensionSignature: "M T^-2 I^-2" }, { symbol: "C", unit: "T", quantity: "midpoint_nonlinearity_residual", dimensionSignature: "M T^-2 I^-1" }],
    assumptions: ["The wet-core C3 sweep is required before calling the basis applicable to the wet-core target; a C2 bare-core sweep remains diagnostic.", "Core pose, probe position, temperature, current span, calibration age and curvature are bounded before the fit.", "Declared Hall values and source hashes do not authenticate native sensor bytes or calibration quality.", "The central chord is a local approximation over the measured current interval, not a global field law."],
    symbols: ["G", "C", "B_plus", "B_minus", "B_zero", "I_plus", "I_minus", "I_zero"],
  }),
  badge({
    id: "lab.ferrofluid.coil_field_feasibility", title: "Bounded coil-basis field feasibility",
    plainMeaning: "Fit a frozen proposed exterior field increment on designated design sites using a declared per-coil field basis under incremental-current bounds, then predict held-out site residuals.",
    whyItMatters: "It screens whether a specified coil geometry could reproduce the solar-derived low-order vectors without optimizing the same current fit on every evaluation site.",
    subjects: ["ferrofluid", "solar_analogue", "coil", "field_basis"],
    level: "model", status: "diagnostic", family: "bounded_linear_coil_field_fit",
    equations: [{ id: "bounded_field_basis_residual", role: "residual", displayLatex: "\\min_{I_j^-\\leq\\Delta I_j\\leq I_j^+}\\sum_{i\\in D,a}[B_{ia}^{target}-b_{ia}-\\sum_jG_{iaj}\\Delta I_j]^2/\\sigma_{ia}^2", computableExpression: null, operatorKind: "residual", inputSymbols: ["B_target", "b", "G", "Delta_I", "sigma_B"], outputSymbols: ["E_coil"] }],
    units: [{ symbol: "B_target", unit: "T", quantity: "proposed_exterior_field_increment", dimensionSignature: "M T^-2 I^-1" }, { symbol: "G", unit: "T/A", quantity: "per_coil_field_basis", dimensionSignature: "M T^-2 I^-2" }, { symbol: "Delta_I", unit: "A", quantity: "incremental_coil_current", dimensionSignature: "I" }, { symbol: "E_coil", unit: "1", quantity: "normalized_field_residual", dimensionSignature: "1" }],
    assumptions: ["The field basis is approximately linear over the declared current and temperature range.", "Design sites determine the current fit; held-out residuals are predictions from supplied basis coefficients, not measured post-drive Hall results.", "Calibration hashes supplied to the isolated ferrofluid MCP are not independently verified.", "A reachable vector pattern does not establish levitation, coil thermal safety, or solar dynamo similarity."],
    symbols: ["B_target", "b", "G", "Delta_I", "sigma_B", "E_coil"],
  }),
  badge({
    id: "lab.ferrofluid.solar_field_comparison", title: "Held-out solar dipole geometry comparison",
    plainMeaning: "A frozen low-order Star Watcher target is scored against registered exterior three-axis measurements after one amplitude fit on training sites.",
    whyItMatters: "The score must preserve solar source identity, signed orientation and held-out probe sites; a moving contour alone cannot supply a field match.",
    subjects: ["star_watcher", "ferrofluid", "solar_analogue", "magnetic_field"],
    level: "diagnostic_gate", status: "blocked", family: "ferrofluid_held_out_solar_dipole_comparison",
    equations: [{ id: "held_out_field_residual", role: "residual", displayLatex: "E_B^2=\\frac{\\sum_{h\\in H}\\|\\mathbf B_{lab,h}-\\mathbf B_{bg,h}-a\\mathbf b_1(\\mathbf x_h;\\hat{\\mathbf n}_{lab})\\|^2}{\\sum_{h\\in H}\\|\\mathbf B_{lab,h}-\\mathbf B_{bg,h}\\|^2}", computableExpression: null, operatorKind: "residual", inputSymbols: ["B_lab", "B_bg", "a", "b_1", "x_h", "n_lab"], outputSymbols: ["E_B"] }, { id: "normalized_residual_from_sums", role: "calculator_demo", displayLatex: "E_B=\\sqrt{S_{res}/S_{obs}}", computableExpression: "E_B = sqrt(S_res / S_obs)", operatorKind: "scalar_expression", inputSymbols: ["S_res", "S_obs"], outputSymbols: ["E_B"] }],
    units: [{ symbol: "E_B", unit: "1", quantity: "held_out_normalized_exterior_vector_field_error", dimensionSignature: "1" }, { symbol: "S_res", unit: "T^2", quantity: "sum_of_squared_vector_residuals", dimensionSignature: "M^2 T^-4 I^-2" }, { symbol: "S_obs", unit: "T^2", quantity: "sum_of_squared_observed_vectors", dimensionSignature: "M^2 T^-4 I^-2" }],
    assumptions: ["The source, transform, ROI, train/held-out sites and score are frozen before the evaluated run.", "The amplitude is fitted on training sites only; measured core pose and lift current accompany every field sample.", "The scalar calculator requires S_obs > 0 and cannot obtain or authenticate the underlying vector sums.", "A Stage A temporary support can calibrate a field but cannot establish untethered-core performance or solar dynamo action."],
    symbols: ["E_B", "B_lab", "B_bg", "b_1", "n_lab", "a", "S_res", "S_obs"],
    calculatorPayloads: [{ id: "ferrofluid_normalized_held_out_vector_error", expression: "E_B = sqrt(S_res / S_obs)", displayLatex: "E_B=\\sqrt{S_{res}/S_{obs}}", preferredAction: "solve_with_steps", targetVariable: "E_B", setupContext: null }],
  }),
  badge({
    id: "lab.ferrofluid.core_force_balance", title: "Free-core force and stability screen",
    plainMeaning: "The proposed untethered ring or sphere must balance magnetic force, buoyancy and weight at the measured gap.",
    whyItMatters: "Contact holding force and a single Hall reading cannot establish stable six-degree-of-freedom levitation.",
    subjects: ["ferrofluid", "levitation", "buoyancy", "apparatus"],
    level: "diagnostic_gate", status: "review", family: "ferrofluid_free_core_force_balance",
    equations: [{ id: "free_core_vertical_balance", role: "constraint", displayLatex: "F_{z,mag}(z,I,q)+\\rho_{bath}gV_{disp}-m_{assembly}g=0", computableExpression: null, operatorKind: "gate_status", inputSymbols: ["F_z_mag", "rho_bath", "g", "V_disp", "m_assembly"], outputSymbols: ["vertical_force_residual"] }],
    units: [{ symbol: "vertical_force_residual", unit: "N", quantity: "net_vertical_force", dimensionSignature: "M L T^-2" }],
    assumptions: ["No free-core lift or stability has been measured.", "Lateral, tilt and yaw escape tests remain separate gates."],
    symbols: ["F_z_mag", "V_disp", "m_assembly", "z"],
  }),
  badge({
    id: "lab.ferrofluid.two_phase_interface", title: "Classical magnetic-fluid interface",
    plainMeaning: "The visible contour is a two-phase viscous free-boundary response to magnetic, gravitational and interfacial stresses.",
    whyItMatters: "A silhouette can change through viscosity, convection, core motion, refraction or segmentation as well as magnetic forcing.",
    subjects: ["ferrofluid", "fluid_interface", "magnetic_stress", "image_contour"],
    level: "model", status: "review", family: "ferrofluid_two_phase_free_boundary",
    equations: [{ id: "bulk_momentum_balance", role: "law", displayLatex: "\\rho D_t\\mathbf u=-\\nabla p+\\nabla\\cdot\\boldsymbol\\tau+\\rho\\mathbf g+\\mathbf f_{mag}", computableExpression: null, operatorKind: "field_sample", inputSymbols: ["rho", "u", "p", "tau", "g", "f_mag"], outputSymbols: ["momentum_residual"] }],
    units: [{ symbol: "A", unit: "1", quantity: "image_plane_contour_response", dimensionSignature: "1" }],
    assumptions: ["The ferrofluid and glycerin are distinct phases with unmeasured interfacial properties.", "Image-plane contours are not 3-D material trajectories."],
    symbols: ["rho", "u", "f_mag", "A"],
    observables: [{ id: "image_plane_contour", canonicalObservableId: "lab_ferrofluid_image_plane_contour_ratio", symbol: "A", quantity: "predeclared_image_plane_contour_ratio", mathematicalType: "scalar", unit: "1", dimensionSignature: "1", coordinateFrame: "registered_camera_image_plane", operationalDefinitionRef: THERMAL, responseModelRef: VIDEO_METHOD }],
  }),
  badge({
    id: "lab.ferrofluid.bulk_thermal_response", title: "Bulk magnetic-fluid thermal response",
    plainMeaning: "A later controlled free-core comparison holds the measured field, coil state, core pose and geometry fixed while measuring a contour response at two fluid temperatures.",
    whyItMatters: "The first stage logs only ambient and exterior-glass temperatures; it cannot yet estimate this controlled contrast.",
    subjects: ["ferrofluid", "thermal_response", "temperature", "star_watcher"],
    level: "diagnostic_gate", status: "blocked", family: "ferrofluid_bulk_thermal_contrast",
    equations: [{ id: "controlled_bulk_contrast", role: "definition", displayLatex: "\\Delta A=A(T_2;B,I_{coil},q,G)-A(T_1;B,I_{coil},q,G)", computableExpression: null, operatorKind: "residual", inputSymbols: ["T_1", "T_2", "B", "I_coil", "q", "G"], outputSymbols: ["Delta_A"] }],
    units: [{ symbol: "Delta_A", unit: "1", quantity: "contour_response_difference", dimensionSignature: "1" }, { symbol: "T", unit: "K", quantity: "fluid_temperature", dimensionSignature: "Theta" }],
    assumptions: ["T0 exterior temperatures are passive proxies, not calibrated fluid temperatures.", "T3 requires a separate temperature-rated vessel, fluid sensors and controlled protocol."],
    symbols: ["Delta_A", "T_1", "T_2", "B", "I_coil", "q"],
  }),
  badge({
    id: "lab.ferrofluid.energy_ledger", title: "Electrical and mechanical energy ledger",
    plainMeaning: "Separates measured electrical input and winding loss from magnetic force, motion and fluid response.",
    whyItMatters: "Supply ratings and a permanent magnet's field are not measured experimental energy transfer.",
    subjects: ["ferrofluid", "energy", "coil_heating", "apparatus"],
    level: "derived_relation", status: "review", family: "ferrofluid_apparatus_energy_ledger",
    equations: [{ id: "electrical_input", role: "definition", displayLatex: "E_{elec}=\\int V(t)I(t)\\,dt", computableExpression: null, operatorKind: "worldline_integral", inputSymbols: ["V", "I", "t"], outputSymbols: ["E_elec"] }, { id: "winding_loss", role: "definition", displayLatex: "P_{coil}=I^2R(T)", computableExpression: null, operatorKind: "scalar_expression", inputSymbols: ["I", "R", "T"], outputSymbols: ["P_coil"] }],
    units: [{ symbol: "E_elec", unit: "J", quantity: "electrical_input_energy", dimensionSignature: "M L^2 T^-2" }, { symbol: "P_coil", unit: "W", quantity: "coil_resistive_power", dimensionSignature: "M L^2 T^-3" }],
    assumptions: ["Integrate only branches with measured voltage and current traces.", "Case thermistor temperature does not measure a winding hotspot."],
    symbols: ["E_elec", "V", "I", "P_coil", "R"],
  }),
  badge({
    id: "lab.ferrofluid.cross_regime_claim_boundary", title: "Ferrofluid analogy boundary",
    plainMeaning: "A room-temperature magnetic-fluid response is a classical bulk observable, not a solar flare, spin-coherence or boson-star measurement.",
    whyItMatters: "Cross-regime comparison needs a registered observable map, dimensionless similarity domain, error contract and falsifying test.",
    subjects: ["ferrofluid", "solar_analogue", "quantum_fluid", "isomorphism"],
    level: "claim_boundary", status: "blocked", family: "ferrofluid_cross_regime_comparison_gate",
    equations: [{ id: "cross_regime_map_requirement", role: "gate", displayLatex: "\\mathcal M:(E_{lab},\\partial\\Omega_{lab},O_{lab})\\to(E_{target},\\partial\\Omega_{target},O_{target})", computableExpression: null, operatorKind: "gate_status", inputSymbols: ["E_lab", "boundary_lab", "O_lab", "E_target", "boundary_target", "O_target"], outputSymbols: ["map_gate"] }],
    units: [],
    assumptions: ["No term-by-term solar, quantum-fluid or boson-star isomorphism is registered.", "Shared shape or dipole vocabulary cannot create an observable bridge."],
    symbols: ["M", "O_lab", "O_target"],
  }),
];

export const FERROFLUID_THERMAL_APPARATUS_EDGES: TheoryBadgeEdgeV1[] = [
  { id: "ferrofluid_solar_target_requires_carrington_dipole", from: "solar.magnetic.carrington_equivalent_dipole", to: "lab.ferrofluid.star_watcher_target", relation: "requires", label: "The first laboratory solar target derives its signed l=1 axis from an exact Star Watcher radial-map equivalent dipole.", claimBoundaryNote: "The map vector keeps its Carrington frame, acquisition interval, coverage and source flags before the lab transform.", observableBridge: { fromObservableId: "solar_carrington_radial_map_equivalent_l1_vector", toObservableId: "solar_l1_signed_unit_axis_transformed_to_lab", kind: "approximation", authority: "registered", reversible: false, assumptions: ["Exact solar map and proper Carrington-to-lab rotation are frozen before measurement.", "This maps a derived solar axis to a laboratory target direction; it does not transfer solar field amplitude or dynamo physics."], sourceRefs: [EXTERIOR_SCORE], validityDomain: { scaleLog10M: null, coordinateFrames: ["solar_Carrington_at_map_input_interval", "registered_lab_frame_from_Carrington"], conditions: ["nonzero l=1 vector", "declared map coverage", "frozen rotation", "source-free exterior geometry only"] }, errorContract: { kind: "statistical", expression: "Sigma_n = J_map Sigma_map J_map^T + J_R Sigma_R J_R^T; both source covariances must be supplied before evidence admission" } } },
  { id: "ferrofluid_transition_requires_frozen_solar_target", from: "lab.ferrofluid.star_watcher_target", to: "lab.ferrofluid.two_state_dipole_transition", relation: "requires", label: "Two exact solar states use one frozen lab frame and amplitude before differencing.", claimBoundaryNote: "A second map cannot be chosen or rescaled after observing the laboratory response." },
  { id: "ferrofluid_coil_fit_accepts_two_state_transition", from: "lab.ferrofluid.two_state_dipole_transition", to: "lab.ferrofluid.coil_field_feasibility", relation: "requires", label: "The coil basis can fit the frozen two-state exterior field increment on design sites.", claimBoundaryNote: "Predicted holdout residuals remain unmeasured until independent Hall samples are retained." },
  { id: "ferrofluid_solar_comparison_requires_target", from: "lab.ferrofluid.star_watcher_target", to: "lab.ferrofluid.solar_field_comparison", relation: "requires", label: "A source-linked solar comparison requires one pinned Star Watcher target and transform.", claimBoundaryNote: "A changed or unauthenticated map cannot become an unmarked replacement target." },
  { id: "ferrofluid_coil_fit_requires_target", from: "lab.ferrofluid.star_watcher_target", to: "lab.ferrofluid.coil_field_feasibility", relation: "requires", label: "The coil fit consumes the frozen proposed baseline-to-step field vectors.", claimBoundaryNote: "The solar map supplies geometry; the requested tesla scale is selected in the laboratory." },
  { id: "ferrofluid_coil_fit_requires_field_basis", from: "lab.ferrofluid.apparatus_field", to: "lab.ferrofluid.coil_field_feasibility", relation: "requires", label: "Each candidate winding needs a measured three-axis field basis at the frozen sites.", claimBoundaryNote: "A caller-declared basis and residual do not authenticate coil calibration or safety." },
  { id: "ferrofluid_hall_basis_requires_apparatus_field", from: "lab.ferrofluid.apparatus_field", to: "lab.ferrofluid.hall_derived_coil_basis", relation: "requires", label: "The local basis is estimated from current and Hall changes in a held apparatus state.", claimBoundaryNote: "The input vectors and instrument provenance remain caller declared." },
  { id: "ferrofluid_coil_fit_accepts_hall_basis", from: "lab.ferrofluid.hall_derived_coil_basis", to: "lab.ferrofluid.coil_field_feasibility", relation: "requires", label: "Measured central-chord slopes can supply the bounded inverse fit after curvature and drift screening.", claimBoundaryNote: "Predicted holdout residuals still need an independent driven Hall run, and electrical/thermal safety is separate." },
  { id: "ferrofluid_solar_comparison_requires_field", from: "lab.ferrofluid.apparatus_field", to: "lab.ferrofluid.solar_field_comparison", relation: "requires", label: "The comparison needs calibrated exterior vector samples and measured core/coil state.", claimBoundaryNote: "A contour or nominal current is not a measured vector field." },
  { id: "ferrofluid_interface_requires_field", from: "lab.ferrofluid.apparatus_field", to: "lab.ferrofluid.two_phase_interface", relation: "requires", label: "Interface interpretation requires a source-separated field model and measured composite field.", claimBoundaryNote: "A modeled field is not an authenticated interior field measurement." },
  { id: "ferrofluid_interface_requires_core", from: "lab.ferrofluid.core_force_balance", to: "lab.ferrofluid.two_phase_interface", relation: "requires", label: "Untethered interface interpretation requires independently observed core pose and stability.", claimBoundaryNote: "This edge applies to the proposed free-core profile, not the historical string rig." },
  { id: "ferrofluid_thermal_requires_interface", from: "lab.ferrofluid.two_phase_interface", to: "lab.ferrofluid.bulk_thermal_response", relation: "requires", label: "Thermal contrast requires a predeclared contour observable and nuisance controls.", claimBoundaryNote: "Exterior-glass temperature alone cannot supply the fluid-temperature variable." },
  { id: "ferrofluid_thermal_requires_energy", from: "lab.ferrofluid.energy_ledger", to: "lab.ferrofluid.bulk_thermal_response", relation: "requires", label: "Thermal interpretation requires measured drive and dissipation context.", claimBoundaryNote: "Electrical input and coil loss are not automatically fluid heat or spin response." },
  { id: "ferrofluid_boundary_blocks_solar", from: "lab.ferrofluid.cross_regime_claim_boundary", to: "solar.mhd.footpoint_poynting_flux", relation: "blocks", label: "The laboratory energy ledger does not establish solar MHD Poynting flux or reconnection.", claimBoundaryNote: "No registered observable bridge or dimensionless validity domain connects these outcomes." },
  { id: "ferrofluid_boundary_blocks_bose", from: "lab.ferrofluid.cross_regime_claim_boundary", to: "low_temp.bose.phase_space_density_threshold", relation: "blocks", label: "The visible ferrofluid response does not measure Bose phase-space density.", claimBoundaryNote: "Room-temperature colloid contour and quantum occupation are distinct observables." },
];

export function buildFerrofluidThermalApparatusBadgesV1(): { badges: TheoryBadgeV1[]; edges: TheoryBadgeEdgeV1[] } {
  return {
    badges: FERROFLUID_THERMAL_APPARATUS_BADGES.map(badge => ({ ...badge })),
    edges: FERROFLUID_THERMAL_APPARATUS_EDGES.map(edge => ({ ...edge })),
  };
}
