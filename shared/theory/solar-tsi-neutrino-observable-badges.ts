import type { TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const DOC = "docs/research/star-watcher-solar-irradiance-neutrino-comparison-2026-10-17.md";
const OPERATOR = "scripts/research/solar_tsi_neutrino_overlap_v1.py";

export const SOLAR_TSI_NEUTRINO_OBSERVABLE_BADGES: TheoryBadgeV1[] = [
  {
    id: "solar.observation.tsi_7be_distance_normalized_overlap",
    title: "Distance-normalized solar irradiance and 7Be detector-rate overlap",
    plainMeaning: "Join real TSI and published solar-neutrino detector-rate bins on their common dates, and remove the shared Earth-distance factor before inspecting a residual association.",
    whyItMatters: "An orbital correlation can otherwise be misread as evidence that surface brightness determines neutrino production or supports a shared electron coupling.",
    level: "model",
    status: "diagnostic",
    subjects: ["solar_irradiance", "solar_neutrino", "Borexino", "SORCE", "StarSim"],
    simulationOwners: ["stellar_reference"],
    equationFamilies: ["solar_observable_distance_normalization"],
    tags: ["real_data_join", "orbital_geometry", "diagnostic_only", "not_neutrino_flux"],
    equations: [
      {
        id: "solar_tsi_neutrino_overlap_operator_v1",
        role: "definition",
        operatorKind: "noncomputable_reference",
        displayLatex: "g_b=\\langle I_{Earth}(t)/I_{1AU}(t)\\rangle_b,\\quad R_{1AU,b}=R_{obs,b}/g_b",
        inputSymbols: ["I_earth_t", "I_1au_t", "R_obs_bin", "time_bin"],
        outputSymbols: ["g_bin", "R_1au_bin", "r_overlap"],
      },
    ],
    units: [
      { symbol: "I_earth_t", unit: "W/m^2", quantity: "TSI_at_Earth_distance", dimensionSignature: "M T^-3" },
      { symbol: "I_1au_t", unit: "W/m^2", quantity: "TSI_at_1AU", dimensionSignature: "M T^-3" },
      { symbol: "R_obs_bin", unit: "counts/day/100 ton", quantity: "Borexino_7Be_like_detector_event_rate", dimensionSignature: "T^-1 M^-1" },
      { symbol: "R_1au_bin", unit: "counts/day/100 ton", quantity: "orbit_normalized_detector_event_rate", dimensionSignature: "T^-1 M^-1" },
      { symbol: "g_bin", unit: "1", quantity: "Earth_Sun_inverse_square_factor", dimensionSignature: "1" },
      { symbol: "r_overlap", unit: "1", quantity: "sample_Pearson_correlation", dimensionSignature: "1" },
    ],
    assumptions: [
      "SORCE daily Level 3 TSI and Borexino published 30.4-day 7Be-like rates refer to overlapping dates, with at least 24 TSI days per retained bin.",
      "Both signals share an approximately inverse-square Earth-distance factor; the operator removes this geometric term from the detector rate using the SORCE Earth/1-AU ratio.",
      "The detector rate is not a source neutrino flux. Its flavor response, exposure, backgrounds, and covariance are not inferred by this data join.",
      "A correlation is not a weak-interaction or electron-dipole coupling estimate; surface TSI and core neutrinos are distinct observables.",
    ],
    calculatorPayloads: [],
    sourceRefs: [
      { kind: "doc", path: DOC, note: "Intake, source identities, replay receipt, and claim boundary." },
      { kind: "repo_module", path: OPERATOR, note: "Versioned source join and orbital-distance correction." },
      { kind: "repo_module", path: "server/services/solar-research/solar-comparison-operator.ts", note: "Platform replay of the same archival join plus separately labeled daily irradiance context. Reflection exposes its versioned result reader; no live neutrino inference." },
      { kind: "literature_ref", id: "https://lasp.colorado.edu/sorce/data/tsi-data/", note: "SORCE/TIM Level 3 TSI product and version." },
      { kind: "literature_ref", id: "https://borex.lngs.infn.it/papers/articles/solar_nu/seasonal-modulation-of-the-7be-solar-neutrino-rate-in-borexino/", note: "Borexino seasonal-rate data release and interpretation." },
    ],
    hintKeys: {
      subjects: ["solar irradiance", "solar neutrino", "Borexino", "SORCE", "Star Watcher"],
      symbols: ["I_1au_t", "R_1au_bin", "g_bin", "r_overlap"],
      unitSignatures: ["M T^-3", "T^-1 M^-1", "1"],
      repoPaths: [DOC, OPERATOR],
      equationFamilies: ["solar_observable_distance_normalization"],
      simulationOwners: ["stellar_reference"],
    },
    claimBoundary: {
      diagnosticOnly: true,
      doesValidateNHM2: false,
      validationClaimAllowed: false,
      physicalMechanismClaimAllowed: false,
      promotionAllowed: false,
    },
  },
];

export const SOLAR_TSI_NEUTRINO_OBSERVABLE_EDGES: TheoryBadgeEdgeV1[] = [
  {
    id: "solar_luminosity_documents_tsi_neutrino_overlap",
    from: "solar.spectrum.stefan_boltzmann_luminosity",
    to: "solar.observation.tsi_7be_distance_normalized_overlap",
    relation: "documents",
    label: "Surface irradiance is a radiative observable in a declared 1-AU frame.",
    claimBoundaryNote: "Bolometric brightness is not a same-day neutrino-count conversion.",
  },
  {
    id: "solar_neutrino_flux_documents_tsi_neutrino_overlap",
    from: "solar.reference.neutrino_flux_context",
    to: "solar.observation.tsi_7be_distance_normalized_overlap",
    relation: "documents",
    label: "Neutrino source-flux context is required to interpret a detector event-rate series.",
    claimBoundaryNote: "The released Borexino event-rate bins are not themselves a solar source flux.",
  },
  {
    id: "solar_tsi_overlap_documents_electron_cross_scale_gate",
    from: "solar.observation.tsi_7be_distance_normalized_overlap",
    to: "research.electron_cross_scale_weak_dipole_gate",
    relation: "documents",
    label: "The real-data join exposes a geometric confound and identifies the independent observables a proposed model must predict.",
    claimBoundaryNote: "The overlap comparison alone cannot open the common-coupling gate.",
  },
];
