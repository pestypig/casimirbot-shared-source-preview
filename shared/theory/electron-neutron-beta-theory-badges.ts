// math-stage: diagnostic
import type { TheoryBadgeEdgeV1, TheoryBadgeV1 } from "../contracts/theory-badge-graph.v1";

const NOTE = "docs/research/electron-neutron-beta-benchmark-2026-10-21.md";
const OPERATOR = "scripts/research/electron_neutron_beta_v1.py";
const RECEIPT = "scripts/research/data/electron_neutron_beta_receipt_v1.json";
const RADIATIVE_NOTE = "docs/research/electron-neutron-beta-inclusive-radiative-sm-2026-10-21.md";
const RADIATIVE_OPERATOR = "scripts/research/electron_neutron_beta_radiative_sm_v1.py";
const RADIATIVE_RECEIPT = "scripts/research/data/electron_neutron_beta_radiative_sm_receipt_v1.json";
const boundary: TheoryBadgeV1["claimBoundary"] = {
  diagnosticOnly: true, doesValidateNHM2: false, validationClaimAllowed: false,
  physicalMechanismClaimAllowed: false, promotionAllowed: false,
};
const make = (id: string, title: string, meaning: string, status: TheoryBadgeV1["status"],
  level: TheoryBadgeV1["level"], equations: TheoryBadgeV1["equations"], assumptions: string[]): TheoryBadgeV1 => ({
  id, title, plainMeaning: meaning,
  whyItMatters: "Separates a calculated charged-current benchmark from the missing geometric origin of particle conversion.",
  status, level, subjects: ["neutron_beta_decay", "electron_weak_dipole", "polarized_angular_correlation", "charge_conservation"],
  simulationOwners: ["general_physics"], equationFamilies: ["electron_neutron_beta_tree_v1"],
  tags: ["diagnostic_only", "finite_electron_mass", "no_neutron_fit", "no_solar_fit", "positive_Warsaw_action"],
  equations, assumptions, units: [
    { symbol: "GF", unit: "MeV^-2", quantity: "Fermi_constant", dimensionSignature: "energy^-2" },
    ...["mn", "mp", "me", "Ee_MeV", "Q_n_MeV", "Ee_max_MeV"].map(symbol => ({ symbol, unit: "MeV", quantity: "rest_energy_or_electron_energy", dimensionSignature: "energy" })),
    ...["kappaW_1TeV", "kappaB_1TeV"].map(symbol => ({ symbol, unit: "GeV^-2", quantity: "Warsaw_dipole_coefficient_at_1TeV", dimensionSignature: "energy^-2" })),
    { symbol: "Gamma_n_tree_sMinus1", unit: "s^-1", quantity: "tree_neutron_decay_rate", dimensionSignature: "T^-1" },
    { symbol: "dGamma_dEe", unit: "s^-1 MeV^-1", quantity: "electron_energy_rate_density", dimensionSignature: "T^-1 energy^-1" },
    ...["Vud", "gA", "f2", "A_beta_Ee", "P_n", "beta_e"].map(symbol => ({ symbol, unit: "1", quantity: "dimensionless_coupling_or_angular_coefficient", dimensionSignature: "1" })),
  ], calculatorPayloads: [], claimBoundary: boundary,
  sourceRefs: [{ kind: "doc", path: NOTE }, { kind: "repo_module", path: OPERATOR }, { kind: "artifact", path: RECEIPT },
    { kind: "literature_ref", id: "https://arxiv.org/html/1212.0332v5" },
    { kind: "literature_ref", id: "https://arxiv.org/html/1805.12130v1" },
    { kind: "literature_ref", id: "https://physics.nist.gov/cuu/Constants/Table/allascii.txt" },
    { kind: "literature_ref", id: "https://pdg.lbl.gov/2025/reviews/rpp2025-rev-vud-vus.pdf" }],
  hintKeys: { subjects: ["neutron_beta_decay", "weak_magnetism", "electron_weak_dipole"],
    symbols: equations.flatMap(e => [...e.inputSymbols, ...e.outputSymbols]),
    unitSignatures: ["s^-1", "GeV^-2", "MeV"], repoPaths: [NOTE, OPERATOR, RECEIPT],
    equationFamilies: ["electron_neutron_beta_tree_v1"], simulationOwners: ["general_physics"] },
});

const radiative = make("electron.weak.neutron_beta_inclusive_radiative_sm",
  "Inclusive neutron SM electron-track radiative kernel with independent axial matching",
  "An additive Coulomb, inclusive virtual/real outer-radiative and first-recoil SM kernel gives finite electron-energy bins and a rate family depending on an unresolved lattice-to-decay axial/vector matching parameter.",
  "diagnostic", "model", [
    { id: "neutron_beta_inclusive_SM_order_prescription_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "d\\Gamma=CpE(E_0-E)^2\\{(1+3g_0^2)[1+\\delta_C+\\delta_{out}+\\Delta_R^V+\\delta_{rec}]+6g_0^2\\epsilon_{AV}\\}dE",
      computableExpression: null, inputSymbols: ["GF", "Vud", "gA", "f2", "mn", "mp", "me", "Ee_MeV", "alpha", "DeltaV", "epsilon_AV"],
      outputSymbols: ["Gamma_SM_conditional_sMinus1", "SM_electron_bin_rates", "dGamma_per_epsilonAV"] },
    { id: "neutron_beta_lattice_to_decay_axial_parameter_v1", role: "definition", operatorKind: "noncomputable_reference",
      displayLatex: "\\lambda_{decay}^{(+)}=g_A^{QCD}(1+\\epsilon_{AV}),\\quad\\epsilon_{AV}=\\tfrac12(\\Delta_A^{inner}-\\Delta_V^{inner})+O(\\alpha^2)",
      computableExpression: null, inputSymbols: ["gA", "epsilon_AV"], outputSymbols: ["lambda_decay_positive"] },
    { id: "neutron_beta_virtual_real_IR_cancellation_v1", role: "constraint", operatorKind: "noncomputable_reference",
      displayLatex: "\\lim_{\\mu_\\gamma\\to0}[g_{virtual}(E,\\mu_\\gamma)+g_{real}(E,\\mu_\\gamma)]=g_{Sirlin}(E,E_0)",
      computableExpression: null, inputSymbols: ["Ee_MeV", "mu_gamma_MeV", "E0_MeV"], outputSymbols: ["inclusive_outer_g"] },
  ], [
    "The observable is electron track total energy in the neutron rest frame, fully inclusive in photon energy and direction with no veto or recombination; it is not calorimetric energy or an observed recoil correlation.",
    "Coulomb pi*alpha/beta, Sirlin outer O(alpha), one vector-inner reference insertion and published tree O(Q/M) recoil are additive. Mixed products, alpha^2 and alpha*Q/M are excluded; exact E0 is a fixed support convention.",
    "GF is muon-decay normalized. Superallowed Vud has the chosen vector inner factor divided out in extraction and receives that factor once in the neutron rate. Their full extraction covariance is not supplied or invented.",
    "The positive lattice-QCD gA is not assumed to equal the radiatively matched decay ratio. epsilon_AV is the finite relative axial/vector inner matching after common outer subtraction, including the required hadronic two-current, pion/EM and three-current terms.",
    "epsilon_AV has no assigned numerical value, prior or uncertainty. Its complete ratio is scale independent at retained order; an isolated MSbar LEC or partial gammaW box difference is not substituted for it.",
    "The zero-epsilon intercept is conditional. Neither neutron lifetime nor asymmetry data select an input, and no complete physical-baseline or geometric-origin claim follows.",
    "The frozen direct-dipole and kappaB=0 outputs remain byte-identical; the SM radiative factor is not applied to new-dipole columns. Their alpha*kappa matching remains separate.",
  ]);
radiative.sourceRefs.push(
  { kind: "doc", path: RADIATIVE_NOTE },
  { kind: "repo_module", path: RADIATIVE_OPERATOR },
  { kind: "artifact", path: RADIATIVE_RECEIPT },
  { kind: "literature_ref", id: "https://arxiv.org/html/1105.2842v1" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2410.21404v3" },
);
radiative.units.push({ symbol: "epsilon_AV", unit: "1", quantity: "finite_relative_axial_vector_inner_matching", dimensionSignature: "1" });
radiative.units.push(
  { symbol: "Gamma_SM_conditional_sMinus1", unit: "s^-1", quantity: "conditional_inclusive_SM_rate", dimensionSignature: "T^-1" },
  { symbol: "SM_electron_bin_rates", unit: "s^-1", quantity: "finite_electron_track_energy_bin_rates", dimensionSignature: "T^-1" },
  { symbol: "dGamma_per_epsilonAV", unit: "s^-1", quantity: "rate_response_per_dimensionless_axial_matching", dimensionSignature: "T^-1" },
  { symbol: "E0_MeV", unit: "MeV", quantity: "electron_total_energy_endpoint", dimensionSignature: "energy" },
  { symbol: "mu_gamma_MeV", unit: "MeV", quantity: "auxiliary_photon_mass_regulator", dimensionSignature: "energy" },
);
radiative.hintKeys.repoPaths.push(RADIATIVE_NOTE, RADIATIVE_OPERATOR, RADIATIVE_RECEIPT);
radiative.hintKeys.subjects.push("inclusive_radiative_correction", "Sirlin_outer", "axial_matching");

const lowEnergy = make("electron.weak.neutron_beta_low_energy_operator_matrix",
  "Neutron charged low-energy operator response matrix",
  "Finite-mass tree spectrum and electron-direction correlation relative to neutron spin are calculated for charged vector, scalar, pseudoscalar, tensor and derivative structures, with one-nucleon scalar/tensor form factors left symbolic.",
  "diagnostic", "model", [
    { id: "neutron_beta_low_energy_linear_operator_matrix_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\delta(d\\Gamma/dE)=\\sum_i R_i(E)\\theta_i,\\quad\\delta A_\\beta(E)=\\sum_i B_i(E)\\theta_i",
      computableExpression: null, inputSymbols: ["Ee_MeV", "etaVL", "etaVR", "s", "p", "t0", "t1", "t2", "t3", "rD"],
      outputSymbols: ["low_energy_rate_response_matrix", "low_energy_A_beta_response_matrix"] },
    { id: "neutron_beta_JMS_charged_product_map_v1", role: "definition", operatorKind: "noncomputable_reference",
      displayLatex: "\\eta_i=C_i/C_{SM},\\ s=g_S(\\eta_{SRL}+\\eta_{SRR}),\\ p=g_P(\\eta_{SRL}-\\eta_{SRR}),\\ t_j=g_{Tj}\\eta_{TRR}",
      computableExpression: null, inputSymbols: ["C_JMS_2GeV", "C_SM", "gS", "gP", "gTj"],
      outputSymbols: ["etaVL", "etaVR", "s", "p", "tj"] },
    { id: "neutron_beta_on_shell_EOM_origin_bookkeeping_v1", role: "constraint", operatorKind: "noncomputable_reference",
      displayLatex: "R_D=R_{Dmom}-m_eR_{VL},\\quad B_D=B_{Dmom}-m_eB_{VL}",
      computableExpression: null, inputSymbols: ["rD", "me", "R_Dmom", "R_VL", "B_Dmom", "B_VL"],
      outputSymbols: ["R_D", "B_D"] },
  ], [
    "The same positive Warsaw action, neutron-rest-frame q=pn-pp=pe+k, sigma=i[gamma,gamma]/2 and finite-mass constant-form-factor covariant reference as the frozen tree kernel are used.",
    "The real WET-3/JMS coefficients are at 2 GeV. Scalar/tensor quark-current normalization is MSbar QCD at that scale; finite charged QED/evanescent matching remains unresolved.",
    "Scalar, pseudoscalar and tensor charges have no assigned values, priors or covariance. t0..t3 share one eta_TRR and are separate form-factor products, not four independent Wilson coefficients.",
    "The full antisymmetric tensor contraction and Hermitian-conjugate chiral projectors fix the factor four to the 2021 epsilon_T convention. The source tensor q_source=pp-pn is explicitly reversed.",
    "The derivative identity is tested on shell; its off-shell Dirac-matrix remainder is nonzero. The complete derivative column is kept without adding its mass-vector descendant twice.",
    "Signed high-scale W/B matching entries give included-term polynomials in unknown one-nucleon FFs only. The tiny old positive-only VLR output is not an admitted derivative or a physical zero.",
    "No solar L1T, neutron fit, pp/pep row, alpha*kappa or complete recoil/radiative prediction is supplied. The independent epsilon_AV remains unresolved in the separate SM radiative family.",
  ]);
lowEnergy.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-low-energy-operator-basis-2026-10-21.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_operator_basis_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_operator_basis_receipt_v1.json" },
  { kind: "literature_ref", id: "https://wcxf.github.io/assets/pdf/WET-3.JMS.pdf" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2401.07902v1" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2010.13797v2" },
);
lowEnergy.units.push(...["etaVL", "etaVR", "s", "p", "t0", "t1", "t2", "t3"].map(symbol => ({
  symbol, unit: "1", quantity: "real_low_energy_coefficient_or_form_factor_product", dimensionSignature: "1",
})), { symbol: "rD", unit: "MeV^-1", quantity: "direct_leptonic_derivative_coefficient", dimensionSignature: "energy^-1" });
lowEnergy.hintKeys.repoPaths.push("docs/research/electron-neutron-beta-low-energy-operator-basis-2026-10-21.md", "scripts/research/electron_neutron_beta_operator_basis_v1.py");
lowEnergy.hintKeys.subjects.push("JMS_charged_current", "scalar_tensor_response", "neutron_form_factors");

const chargeAdmission = make("electron.weak.neutron_beta_scalar_tensor_charge_admission",
  "Neutron leading scalar and tensor charge admission with marginal uncertainty",
  "Primary three-flavor MSbar QCD lattice charges at 2 GeV are substituted in the frozen finite-mass tree matrix; marginal endpoint maps and a declared Cartesian scenario retain missing covariance and symbolic current terms.",
  "diagnostic", "derived_relation", [
    { id: "neutron_beta_leading_charge_affine_substitution_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "R_a=c_a+g_S R_{aS}+g_{T0}R_{aT0}+\\sum_{j\\in\\{P,T1,T2,T3\\}}g_jR_{aj}+\\mathcal R_a",
      computableExpression: null, inputSymbols: ["charged_response_polynomials", "gS_2GeV_Nf3", "gT0_2GeV_Nf3", "symbolic_remaining_currents"],
      outputSymbols: ["charge_admitted_response_polynomials"] },
    { id: "neutron_beta_marginal_endpoint_pushforward_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "I_{aJ}=\\operatorname{sort}(R_{aJ}[g_J^-,g_J^+]),\\quad J\\in\\{S,T0\\}",
      computableExpression: null, inputSymbols: ["charged_response_polynomials", "published_charge_marginal_endpoints"],
      outputSymbols: ["marginal_contribution_endpoint_maps", "conditional_cartesian_scenario_ranges"] },
  ], [
    "RQCD arXiv2305.04717v3 Eqs42/44 gives gS=1.11 +0.14/-0.16 and gT0=0.984 +0.019/-0.029 in Nf3 MSbar QCD at 2 GeV. No extra running or threshold conversion is applied.",
    "Source gJ^N=gJ^pn in isospin-symmetric QCD fixes the charged normalization without factor two; Euclidean spatial tensor continuation multiplies both matrix element and bilinear by the same i.",
    "Charges are at q2=0 with physical average light/strange masses, continuum and infinite volume. Their use across the beta domain is the frozen constant-FF approximation; slopes, isospin/QED effects and additional currents remain unresolved.",
    "Only published asymmetric marginal endpoint information is admitted. No joint gS/gT covariance or paired final samples are supplied; Cartesian scenario ranges are not joint confidence intervals or error distributions.",
    "The same gS and gT0 variables occur in W, B, every energy and every observable. No independent nuisance samples or quadrature across columns are justified.",
    "The existing CalLat gA=1.2711 stays fixed. CLS and MILC/HISQ ensemble families differ, but cross-study covariance is unknown rather than assigned zero. No neutron decay observable determines the admitted charges.",
    "gP, gT1..3, q2 slopes, VLR W/B matching, nominal VLL probe spread, full charged D7 finite/running overlap, epsilon_AV and all charged alpha*kappa terms remain open. No SM radiator or neutral-electron finite subgraph dresses these columns.",
    "Independent high-scale kappaB=0 evaluation retains induced electroweak eB and unpooled frozen Rb/Cs coefficient branches. No beta bound, common-action full rate, solar L1T or geometric conversion mechanism is inferred.",
  ]);
chargeAdmission.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-leading-charge-admission-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_ff_propagation_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_ff_admission_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_ff_receipt_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2305.04717v3" },
);
chargeAdmission.units.push(
  ...["gS_2GeV_Nf3", "gT0_2GeV_Nf3"].map(symbol=>({symbol,unit:"1",quantity:"leading_isovector_nucleon_charge",dimensionSignature:"1"})),
  { symbol: "Gamma_response_per_kappa", unit: "s^-1 GeV^2", quantity: "included_rate_response_per_high_scale_coefficient", dimensionSignature: "T^-1 energy^2" },
  { symbol: "A_response_per_kappa", unit: "GeV^2", quantity: "included_normalized_correlation_response_per_high_scale_coefficient", dimensionSignature: "energy^2" },
);
chargeAdmission.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ff_propagation_v1.py", "docs/research/electron-neutron-beta-leading-charge-admission-2026-10-22.md");
chargeAdmission.hintKeys.subjects.push("lattice_scalar_tensor_charges", "missing_covariance", "marginal_uncertainty");

const vectorPrecision = make("electron.matching.neutron_charged_vector_precision",
  "Installed charged-vector matching precision and derivative-origin inventory",
  "Signed W/B scans, high-precision Standard Model subtraction, separate running controls and analytic dependency tracing qualify an installed dimension-six vector map while preserving strict-order zeros and open dimension-seven/radiative terms.",
  "diagnostic", "derived_relation", [
    { id: "neutron_vector_matching_signed_tangent_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "J_{ai}=\\lim_{h\\to0}\\frac{C_a(+h e_i)-C_a(-h e_i)}{2h},\\quad\\eta_a=C_a/(-2\\sqrt2G_FV_{ud})",
      computableExpression: null, inputSymbols: ["signed_installed_matching_probes", "installed_formula_hashes", "matching_and_RGE_precision_controls", "C_SM"],
      outputSymbols: ["qualified_installed_VLL_VLR_slopes"] },
    { id: "neutron_vector_matching_on_shell_origin_v1", role: "constraint", operatorKind: "noncomputable_reference",
      displayLatex: "\\eta_{VL}R_{VL}+r_DR_D=(\\eta_{VL}-m_er_D)R_{VL}+r_DR_{Dmom}",
      computableExpression: null, inputSymbols: ["etaVL", "rD", "me", "R_VL", "R_D", "R_Dmom"], outputSymbols: ["derivative_basis_equivalent_response"] },
  ], [
    "The pinned installed Wilson2.5.2 model has real positive-Warsaw eW/eB inputs at1TeV, EW matching at91.1876GeV, WET3/JMS at2GeV, and declared package matching/input parameters and evanescent choices.",
    "Standard Model subtraction is evaluated at50/80 decimal matching precision over the same binary64 evolved tensors and contractions. This is not arbitrary-precision RGE, improved input extraction, complete higher-loop accuracy or physical certification.",
    "Signed h=1e-8 and1e-9 and two subsequent RGE tolerance profiles agree. Small binary64 VLL subtraction failures, large-probe flavor/nonlinear failures, a wrong-parameter pilot and a stopped overstrict tolerance trial remain recorded.",
    "VLR depends on phiud in both installed matching assignments. Direct seed beta_phiud and strict single-step leading-log VLR vanish; numerically resummed running generates tiny nonzero entries. Fixed-background dependency/power checks are not complete four-loop or D7 matching.",
    "New vector entries update only the existing included-term neutron map. Leading gS/gT0 charges and common marginal/box scenarios, unknown covariance and gP/gT1..3/slopes remain frozen; no unknown physical current becomes zero.",
    "Complete D or Dmom with the -me*rD vector shift is permitted. An extra descendant appended to complete D fails rate/spectrum controls; normalized A alone is insensitive to pure VL rescaling at linear order.",
    "Static D6 dipole-dependency absence does not close D7 finite/running overlap. epsilon_AV, full charged alpha*kappa, other currents and physical uncertainty remain open; no SM or neutral-electron radiator is imported.",
    "Independent W/B columns and independently updated high-scale B0 with induced EW eB and unpooled Rb/Cs records are diagnostic model outputs, not a neutron fit, new beta bound, solar L1T or geometric-origin result.",
  ]);
vectorPrecision.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-vector-matching-precision-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_vector_matching_report_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_vector_matching_receipt_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/abs/1908.05295v3" },
);
vectorPrecision.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_vector_matching_report_v1.py");
vectorPrecision.hintKeys.subjects.push("charged_vector_matching", "subtractive_cancellation", "phiud_running", "derivative_origin_inventory");

const chargedUV = make("electron.matching.charged_derivative_QED_UV_subblock",
  "Charged derivative one-loop QED projected UV subblock",
  "A convention-pinned partonic charged operator, all six photon topologies and field factors yield a checked simple-pole projection; evanescent, full off-shell and physical matching/radiation closure remain open.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_covariant_seed_v1", role: "definition", operatorKind: "noncomputable_reference",
      displayLatex: "O_D=(\\bar u\\gamma_\\mu P_Ld)D_\\rho^{(+1)}(\\bar e\\sigma^{\\rho\\mu}P_L\\nu),\\quad D-R+M+X=0",
      computableExpression: null, inputSymbols: ["charged_quark_current", "charged_lepton_tensor", "QED_covariant_derivative", "mass_and_EOM_convention"],
      outputSymbols: ["charged_D_R_M_X_vertices"] },
    { id: "charged_d7_projected_simple_UV_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\mathcal R_{(D,M)}=\\begin{pmatrix}-1/3&0\\\\2/3&-1\\end{pmatrix},\\quad \\Gamma_{UV}=\\frac{\\alpha}{4\\pi\\bar\\epsilon}\\mathcal R",
      computableExpression: null, inputSymbols: ["charged_D_R_M_X_vertices", "six_photon_topologies", "MS_field_and_mass_sources", "on_shell_chiral_projection"],
      outputSymbols: ["charged_projected_UV_subblock", "open_Dirac_pole_tensors"] },
  ], [
    "Partonic ubar gammaPL d and ebar sigmaPLnu, color identity, charges Qu=2/3,Qd=-1/3,Qe=-1,Qnu=0, metric+---, sigma=i[gamma,gamma]/2, q=p_d-p_u=p_e+k. The derivative has a single required photon contact attachable to e,u or d.",
    "The calculation includes u-d vertex, e-u and e-d exchanges, all three contact attachments and charged external MS field factors. The projected block has massless u/d and neutral massless nu, with symbolic electron MS mass M=me O_VL.",
    "All six Feynman-gauge projections are checked by an independent exact rational spinor contraction. General covariant xi and photon Ward checks are separate. Missing a contact can evade on-shell xi cancellation but fails the photon Ward test.",
    "The raw X EOM insertion gives -3M rather than zero. Independently calculated electron self UV gives Zm=1-3 alpha/(4pi epsbar); its bare-mass source factors cancel the projected X residue and preserve D-R+M+X. No neutral finite mass relation or finite LSZ result is imported.",
    "The reference subtraction scale is2GeV, alpha is symbolic, and UV/IR separation uses an auxiliary denominator mass. This is a four-dimensional physical simple-pole projection in a declared NDR/open-line scheme, not a complete d-dimensional evanescent or BRST/EOM basis.",
    "Quark-mass descendants, full d-dimensional/evanescent and external-photon counterterm closure, QCD and thresholds, full finite charged matching, observable radiation and epsilon_AV remain open. No complete running to2GeV or beta/reactor correction follows.",
    "Earlier W/B maps, shared leading-charge scenarios, symbolic form factors/slopes/covariance and separate high-scale B0 with induced eB/unpooled electron branches stay frozen. No neutron fit, solar L1T or geometric-origin claim is supplied.",
  ]);
chargedUV.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-qed-uv-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_qed_uv_v1.py" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_qed_exact_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_qed_uv_receipt_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2005.08013v2" },
);
chargedUV.units.push({symbol:"C_D",unit:"GeV^-3",quantity:"charged_derivative_Wilson_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"projected_UV_residue",unit:"1",quantity:"simple_pole_projection_coefficients",dimensionSignature:"1"});
chargedUV.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_qed_uv_v1.py", "docs/research/electron-neutron-beta-charged-d7-qed-uv-2026-10-22.md");
chargedUV.hintKeys.subjects.push("charged_QED_UV", "dimension_seven", "covariant_photon_contacts", "partial_operator_closure");

const chargedPhotonBasis = make("electron.matching.charged_derivative_QED_photon_basis",
  "Charged D7 photon poles and physical derivative/mass basis",
  "Direct external-photon insertions and unshelled four-point tensors close a ten-direction physical basis; five EOM directions yield a checked one-loop physical logarithm, with d-dimensional and finite/source closure open.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_distributed_photon_map_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\mathcal R_A(D,R,M,X)=(2/9,2/9,0,0)T_A,\\quad QN=R_QQ",
      computableExpression: null, inputSymbols: ["open_Dirac_pole_tensors", "distributed_derivative_sources", "symbolic_MS_quark_electron_masses", "direct_internal_photon_insertions"],
      outputSymbols: ["charged_photon_counterterm_rows", "ten_direction_physical_basis_map", "five_direction_EOM_quotient"] },
    { id: "charged_d7_one_loop_physical_log_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "C_Q(\\mu)=C_Q(\\mu_0)-2a\\log(\\mu/\\mu_0)R_QC_Q(\\mu_0)+O(a^2L^2,a^2L)",
      computableExpression: null, inputSymbols: ["five_direction_EOM_quotient", "specified_QED_boundary_at_mu0", "zero_reference_evanescent_sources"],
      outputSymbols: ["bounded_one_loop_physical_coefficient_log"] },
  ], [
    "The same ordered charged QED sector, metric+---, sigma=i[gamma,gamma]/2, Qu=2/3,Qd=-1/3,Qe=-1 and neutral massless nu as the prerequisite is used. Reference mu0=2GeV, alpha symbolic, coefficients GeV^-3; quark/electron MS masses are symbolic, with no QCD/threshold evolution.",
    "Six derivative directions after total-derivative IBP plus me VLL, mu SLL, mu TLL and md SRL are independent before external fermion shells. All ten columns and every direct photon component are checked by guarded Gaussian-integer arithmetic, not rounded fitted coefficients.",
    "The five fermion-EOM directions remain explicit source directions. Their invariant subspace requires each MS mass-source factor once; the quotient intertwiner is exact. The old on-shell -1/3 coefficient alone gives the wrong photon contact, whose D and R residues are +2/9 T_A.",
    "Ordered NDR/open-chain lifts define E_w=w_d-Lift(P4 w_d), with zero epsilon-dependent additions. Individual evanescent poles/insertion/finite counterterms and antifield/ghost/BRST-source rows remain unresolved; the ten-direction closure is physical four-dimensional closure only.",
    "The new quotient supports only the one-loop physical logarithm for C_E(mu0)=0 and coefficient orientation beta=-2a R_Q C_Q. It is not a complete d-dimensional ADM, finite scheme matching, exponentiated/resummed solution or an EW seed evolved to2GeV.",
    "Finite charged EW/hadronic matching, external shells/real radiation, epsilon_AV, physical uncertainty and neutron/reactor observables remain open. No neutral finite LSZ, SM radiator, solar L1T, neutron residual fit or geometric-origin authority is imported.",
  ]);
chargedPhotonBasis.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-photon-basis-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_photon_basis_v1.py" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_distributed_exact_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_distributed_receipt_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2401.16904v2" },
);
chargedPhotonBasis.units.push({symbol:"C_Q",unit:"GeV^-3",quantity:"ordered_physical_D7_source_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"R_Q",unit:"1",quantity:"one_loop_physical_pole_map",dimensionSignature:"1"});
chargedPhotonBasis.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_photon_basis_v1.py", "docs/research/electron-neutron-beta-charged-d7-photon-basis-2026-10-22.md");
chargedPhotonBasis.hintKeys.subjects.push("charged_QED_photon_counterterm", "derivative_distribution", "mass_descendant", "evanescent_prescription", "physical_EOM_quotient");

const chargedQCD = make("electron.matching.charged_derivative_QED_QCD_fixed_order",
  "Charged D7 QCD derivative mixing and fixed-order physical logarithms",
  "Calculated one-gluon poles and mass-source factors preserve the previous EOM quotient and protect the complete D source, while a separate conditional EW boundary projection leaves finite and d-dimensional matching open.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_QCD_mass_derivative_mixing_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "(R_s)_{\\mu T,T_p}=-4/3,\\quad(R_s)_{\\mu T,\\mu T}=-16/3,\\quad R_s d=0",
      computableExpression: null, inputSymbols: ["ten_direction_physical_basis_map", "five_direction_EOM_quotient", "color_covariant_derivative_sources", "QCD_MS_mass_and_field_factors"],
      outputSymbols: ["charged_QCD_physical_pole_map", "complete_D_QCD_protection"] },
    { id: "charged_d7_QED_QCD_fixed_order_kernel_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "K=I-2\\log(\\mu/\\mu_0)(aR_e+a_sR_s)+O(a^2,a_s^2,aa_s)",
      computableExpression: null, inputSymbols: ["five_direction_EOM_quotient", "charged_QCD_physical_pole_map", "zero_reference_evanescent_sources", "specified_QED_QCD_boundary"],
      outputSymbols: ["fixed_order_QED_QCD_physical_log", "conditional_complete_D_seed_projection"] },
  ], [
    "The same ordered ten-direction 4D basis, symbolic MS masses, metric+---, sigma=i[gamma,gamma]/2 and physical EOM quotient are retained. SU(3) fundamental tr(TA TB)=deltaAB/2 and CF=4/3 are checked explicitly; leptons are colorless.",
    "Quark exchange, both color-covariant derivative contacts, quark field factors and each bare quark-mass source are calculated. Exact Gaussian-integer tensor contractions and the independent nonsinglet vector/axial/scalar/tensor normalization check the physical pole and direct electromagnetic photon Ward identity.",
    "The rank-one QCD quotient mixes T_p into mu TLL; a diagonal factor is rejected. The complete D=Tp-Tpu has zero QCD pole, with derivative mixing and quark-mass running counted once. Missing contacts, derivative loop shift or mass factors fail independent controls.",
    "The combined coefficient beta is -2(a R_e+a_s R_s)C and only its fixed-order single logarithm is admitted. QED/QCD matrices do not commute; mixed products, squared logs, exponentiation and resummation are excluded. Reference evanescent coefficients are zero.",
    "The archived EW seed is a conditional tree boundary at91.1876GeV, with independent W/B and separately retained high-scale B0/induced eB. Finite EW/hadronic/scheme matching and specified higher-order threshold maps are missing; no complete EW seed transported to2GeV or observable follows.",
    "Individual d-dimensional evanescent and non-Abelian external-gluon/ghost/BRST-source rows remain uncomputed. Neutral finite shell/current results, SM radiator, epsilon_AV assignment, neutron residual fit and solar L1T are not imported; physical and geometric-origin gates remain blocked.",
  ]);
chargedQCD.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-qcd-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_qcd_v1.py" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_qcd_exact_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_qcd_receipt_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_conditional_seed_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/html/1706.00410v2" },
);
chargedQCD.units.push({symbol:"C_Q",unit:"GeV^-3",quantity:"ordered_physical_D7_source_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"R_s",unit:"1",quantity:"one_loop_QCD_physical_pole_map",dimensionSignature:"1"});
chargedQCD.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_qcd_v1.py", "docs/research/electron-neutron-beta-charged-d7-qcd-2026-10-22.md");
chargedQCD.hintKeys.subjects.push("charged_QCD_UV", "quark_derivative_mass_mixing", "fixed_order_QED_QCD", "conditional_seed_boundary");

const finiteMassEV = make("electron.matching.charged_derivative_finite_mass_EV_subblock",
  "Charged D7 finite mass-current evanescent insertion subblock",
  "D-dimensional ordered chains give checked finite evanescent-to-physical current rows and a defined comparison-basis conversion; genuine derivative and finite EW/source matching remain explicit unknowns.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_finite_mass_EV_projection_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "F_g=\\lim_{\\epsilon\\to0}P_4V_g(E)/\\epsilon,\\quad E_{van}=E_{MS}-aF_e^TP-a_sF_s^TP",
      computableExpression: null, inputSymbols: ["charged_QCD_physical_pole_map", "ordered_NDR_zero_epsilon_EV_lifts", "d_dimensional_Clifford_rank_actions", "single_MS_mass_source_factors"],
      outputSymbols: ["finite_mass_current_EV_EP_subblock", "specified_vanishing_EV_condition"] },
    { id: "charged_d7_defined_dual_current_finite_conversion_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "O_{dual}=(I+aB_e^T+a_sB_s^T)O_{order}+AE_{van},\\quad C_{dual}=(I-aB_e-a_sB_s)C_{order}",
      computableExpression: null, inputSymbols: ["finite_mass_current_EV_EP_subblock", "specified_dual_current_lifts", "five_direction_EOM_quotient"],
      outputSymbols: ["defined_finite_current_conversion", "symbolic_boundary_with_unknown_EW_derivative_terms"] },
  ], [
    "Same ordered charged PL basis, full antisymmetric tensor sum, metric+---, d=4-2epsilon, open-chain anticommuting gamma5, MS masses and GeV^-3 coefficients. The reference finite EV condition is at2GeV; no anomalous trace is evaluated.",
    "Seven canonical mass-current EV sources and fifteen actual ordered-word aliases are stated explicitly with zero epsilon additions. Clifford ranks and angular d factors are retained until the final P4; independent integer-dimensional blade multiplication checks the recurrence.",
    "The finite EP block subtracts the first epsilon coefficient multiplying the UV pole. Every topology has zero leading P4 pole; omitted finite terms or premature P4 fail. Ordered aliases retain their epsilon-physical remainders and each mass source once.",
    "The comparison lifts are Tp unchanged, meU3/6, muU4/24, muT unchanged and -mdU4RL/24. Finite inverse-transpose maps preserve amplitudes and the chosen EOM extension; they are not a full HV/JMS or finite EW scheme conversion.",
    "Only an algebraic derivative quark-word alias is checked; genuine derivative-distributed EV/source/BRST finite rows remain uncomputed. The derivative input population is not zero-filled. Finite EW/D6-D7/current boundary additions remain explicit symbols.",
    "The fixed-order QED+QCD kernel and archived W/B/B0 boundary stay frozen. For zero reference EV coefficients the new EP term does not itself change the retained one-loop direct-D comparator. No numerical physical2GeV vector, resummation, neutral radiator, neutron fit, solar L1T or geometric-origin claim follows.",
  ]);
finiteMassEV.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-evanescent-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_evanescent_v1.py" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_evanescent_report_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_evanescent_receipt_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_evanescent_symbolic_boundary_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/html/2401.16904v2" },
  { kind: "literature_ref", id: "https://arxiv.org/pdf/hep-ph/9302240v1" },
);
finiteMassEV.units.push({symbol:"C_E",unit:"GeV^-3",quantity:"stated_canonical_EV_source_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"F_EP",unit:"1",quantity:"one_loop_finite_EV_physical_insertion_map",dimensionSignature:"1"});
finiteMassEV.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_evanescent_v1.py", "docs/research/electron-neutron-beta-charged-d7-evanescent-2026-10-22.md");
finiteMassEV.hintKeys.subjects.push("finite_evanescent_counterterm", "d_dimensional_Clifford_chain", "defined_current_scheme_conversion", "unknown_finite_EW_matching");

const genuineDerivativeEV = make("electron.matching.charged_derivative_genuine_EV_finite_block",
  "Charged D7 genuine derivative-EV finite insertion block",
  "Six independent d-dimensional rank-chain derivative sources have calculated finite physical insertions and three executed mixed-gauge domains; higher input ranks, non-Abelian/source closure and finite EW matching remain open.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_genuine_rank_EV_definition_v1", role: "definition", operatorKind: "noncomputable_reference",
      displayLatex: "E_{A,v}=A_2(v)+2B_1(v),\\quad E_{B,v}=B_3(v)+6A_0(v),\\quad v=p,p_u,p_e",
      computableExpression: null, inputSymbols: ["ordered_NDR_zero_epsilon_EV_lifts", "independent_momentum_distributions", "covariant_photon_color_sources"],
      outputSymbols: ["six_genuine_derivative_EV_sources"] },
    { id: "charged_d7_genuine_finite_EP_map_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "F_{g,der}=\\lim_{\\epsilon\\to0}P_4V_g(E_{der})/\\epsilon,\\quad QF_{10,der}=F_{5,der}",
      computableExpression: null, inputSymbols: ["six_genuine_derivative_EV_sources", "d_dimensional_Wick_Clifford_orbit_map", "five_direction_EOM_quotient"],
      outputSymbols: ["finite_genuine_derivative_EV_EP", "executed_mixed_gauge_finite_rows", "boundary_with_remaining_matching_symbols"] },
  ], [
    "Same ordered charged NDR open chains, d4-2epsilon, full sigma/antisymmetric sums, symbolic MS masses, GeV^-3 coefficients and2GeV finite condition. Source is a constant integrated-action coefficient after neutral total-derivative IBP; source-gradient rows are uncomputed.",
    "EA and EB on p,pu,pe are genuine independent rank directions, not epsilon times D or the earlier mass-current EVs. Zero epsilon additions are fixed; no early Fierz, duality or fermion EOM enters the loop contraction.",
    "Exact dummy-index equality orbits use falling factorials in d and full Wick moments, not a numerical dimension fit. Independent direct integer sums, final4D gamma matrices and all six frozen physical derivative columns check the finite block.",
    "Direct gauge rows execute QED-loop photon/gluon and QCD-loop photon attachments with all contacts and xi components. QCD-loop non-Abelian external-gluon/ghost/antifield rows are not computed. Missing contacts, earlyP4, wrong algebraic alias and omitted finite terms fail controls.",
    "The ten-space finite map and EOM quotient retain their remainders. Rank-dual complete-D comparison requires a nonzero tree EV coefficient shift; its insertion difference is not a physical D radiator or finite EW boundary match.",
    "Higher A4/B5 input insertions and complete EV/EOM/BRST finite scheme closure remain open. Unknown finite EW/D6-D7/current terms stay symbolic; no numerical physical2GeV vector, mixed higher-order completeness, neutral factor, neutron fit or solar L1T follows.",
  ]);
genuineDerivativeEV.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-derivative-ev-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_derivative_ev_v1.py" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_derivative_ev_report_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_derivative_ev_receipt_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_derivative_ev_rank_rows_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_derivative_ev_boundary_v1.json" },
);
genuineDerivativeEV.units.push({symbol:"C_ED",unit:"GeV^-3",quantity:"stated_genuine_derivative_EV_source_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"F_derivative_EP",unit:"1",quantity:"finite_derivative_EV_physical_insertion_map",dimensionSignature:"1"});
genuineDerivativeEV.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_derivative_ev_v1.py", "docs/research/electron-neutron-beta-charged-d7-derivative-ev-2026-10-22.md");
genuineDerivativeEV.hintKeys.subjects.push("genuine_derivative_evanescent", "momentum_distribution", "exact_index_orbits", "finite_photon_color_rows", "remaining_finite_matching");

const chargedEWHard = make("electron.matching.charged_derivative_EW_hard_soft_subblocks",
  "Charged D7 one-loop EW/LEFT hard and soft subblocks",
  "The direct EW-scale eW source has a calculated zero pure-QCD hard remainder and a selected heavy-top W-bubble hard amplitude; the complete finite EW coefficient and input conversion remain unresolved.",
  "diagnostic", "derived_relation", [
    { id: "charged_d7_QCD_hard_subtraction_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\mathcal A_{EW,s}-\\mathcal A_{LEFT,s}=\\mathcal A_D^{(0)}a_s C_FF_q\\frac{q^2}{M^2-q^2}=O(D9)",
      computableExpression: null, inputSymbols: ["ordered_complete_D_tree_source", "common_QCD_light_current_and_LSZ", "matched_IR_regulator"],
      outputSymbols: ["computed_QCD_D7_hard_zero"] },
    { id: "charged_d7_top_bubble_selected_hard_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\delta_{top}=-\\frac{g^2N_cm_t^2}{16\\pi^2M^2}\\left[\\frac14-\\frac12\\log\\frac{m_t^2}{\\mu^2}\\right],\\quad \\Delta C_{top}=C_D^{(0)}\\delta_{top}d_D",
      computableExpression: null, inputSymbols: ["g_benchmark", "v_benchmark", "M_equals_gv_over_2", "mt_benchmark", "muH", "ordered_complete_D_tree_source"],
      outputSymbols: ["selected_top_W_bubble_hard_amplitude", "boundary_with_REQUIRED_EW_and_input_terms"] },
  ], [
    "One SM loop, linear EW-scale CeW, first light momentum/mass power, constant source and no external gauge boson. Loop-generated higher EV input insertions feed back at two loops; numerator epsilon/pole terms and required tree EV admixtures still enter now.",
    "Complete pure-QCD light-current vertex and both half-LSZ terms factorize identically before P4 in EW and LEFT; the next heavy-propagator term is D9. Gluon longitudinal UV/IR terms cancel only with LSZ; no two-loop top/gluon graph is counted.",
    "The selected top/light-partner W fermion bubble has an independently integrated finite MSbar two-point scalar. Its exchanged-W Rxi cancellation follows dipole transversality; this is not full EW gauge or matching-scale cancellation.",
    "Archived g=.65,v246.22 imply M80.0215GeV; installed mW/GF uses80.385GeV. The closed-action/archived tree conversion is explicit and the remaining EW input/tadpole conversion is unresolved, not zero.",
    "The dual complete-D lift requires tree EV (+1/2,-1/2)CD and opposite finite physical coefficient/source shifts; a nonzero QCD scheme shift does not contradict a zero physical QCD hard remainder. Mass/EOM descendants and source running are applied once.",
    "Remaining EW two-point, vertex, box, field-strength/source contacts, parameter and SMEFT-mixing counterterms are REQUIRED and uncomputed. B/mixing and full high-scale W column remain uncomputed; no physical2GeV vector, observable, radiator transfer, fit or certification follows.",
  ]);
chargedEWHard.sourceRefs.push(
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-ew-hard-intake-2026-10-22.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-charged-d7-ew-hard-2026-10-22.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_charged_d7_ew_hard_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_ew_hard_receipt_v1.json" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_charged_d7_ew_hard_boundary_v1.json" },
  { kind: "literature_ref", id: "https://arxiv.org/pdf/hep-ph/0507061v3" },
  { kind: "literature_ref", id: "https://arxiv.org/pdf/2211.09144v2" },
);
chargedEWHard.units.push({symbol:"CD",unit:"GeV^-3",quantity:"charged_complete_derivative_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"Pi_W",unit:"GeV^2",quantity:"defined_selected_W_two_point_scalar",dimensionSignature:"energy^2"},
  {symbol:"delta_top",unit:"1",quantity:"selected_relative_hard_amplitude_not_complete_matching",dimensionSignature:"1"});
chargedEWHard.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_charged_d7_ew_hard_v1.py","docs/research/electron-neutron-beta-charged-d7-ew-hard-2026-10-22.md");
chargedEWHard.hintKeys.subjects.push("EW_LEFT_matching","hard_soft_subtraction","matching_order_dependencies","tree_evanescent_admixture","required_EW_counterterms");

const chargedEWInput = make("electron.matching.EW_GF_MW_alphabar_input_map",
  "Explicit GF-MW-alphabar electroweak input and tadpole map",
  "A declared hybrid input scheme supplies dependent parameters and bare-parameter counterterm identities while retaining the archive's unspecified finite conversion and independent Wilson boundary.",
  "diagnostic", "derived_relation", [
    { id: "EW_GF_MW_alphabar_dependent_parameters_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "v_F=(\\sqrt2G_F)^{-1/2},\\quad g_2=2M_W/v_F,\\quad s=\\bar e/g_2,\\quad M_{Z,tree}=M_W/\\sqrt{1-s^2}",
      computableExpression: null, inputSymbols: ["GF_EW", "MW_pole", "alphabar_fullEW", "muH"],
      outputSymbols: ["GF_MW_alphabar_dependent_parameters", "explicit_input_counterterm_map"] },
    { id: "charged_dipole_parameter_counterterm_identity_v1", role: "transform", operatorKind: "noncomputable_reference",
      displayLatex: "\\delta C_D/C_D=\\delta C_{eW}/C_{eW}+\\delta V_{ud}/V_{ud}-\\delta M_W^2/(2M_W^2)",
      computableExpression: null, inputSymbols: ["explicit_input_counterterm_map", "same_bare_mass_identity", "FJ_source_and_tadpole_convention"],
      outputSymbols: ["charged_dipole_parameter_counterterm", "symbolic_archive_finite_conversion_requirements"] },
  ], [
    "Independent physical GF and real-pole MW, independent full-theory MSbar alphabar at muH91.1876GeV; vF,g2,g1 and MZtree are dependent. alphabar is not Thomson or LEFT alpha.",
    "Installed tree input audit derives MZtree91.63392645885284GeV from mW/GF/alpha_e;91.1876GeV is the matching scale. Overdetermined MZ and mixed archived/target parameters are rejected.",
    "FJ explicit connected tadpoles have bare t0=0 and tau=V1prime(v); both W and dipole-H source attachments enter once. No second VEV displacement is appended.",
    "Tree archive/action comparison rho=sqrt2 GF vA² is not a finite one-loop conversion. Same-bare identities retain unknown archive finite parameter/tadpole/Wilson counterterms and the independently supplied alphabar input.",
    "Common scheme labels do not fix detector gL/gR, CF, low-energy charge/mass/regulator completion or a Wilson boundary; no nuclear two-body current or solar transfer follows.",
  ]);
chargedEWInput.units=[
  {symbol:"GF_EW",unit:"GeV^-2",quantity:"physical_muon_decay_Fermi_input",dimensionSignature:"energy^-2"},
  {symbol:"MW_pole",unit:"GeV",quantity:"one_loop_real_W_pole_mass",dimensionSignature:"energy"},
  {symbol:"alphabar_fullEW",unit:"1",quantity:"independent_full_theory_MSbar_charge_input",dimensionSignature:"1"},
  {symbol:"muH",unit:"GeV",quantity:"matching_scale_not_neutral_pole_input",dimensionSignature:"energy"},
];
chargedEWInput.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-input-fermion-intake-2026-10-22.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-input-fermion-2026-10-22.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_input_map_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_input_map_receipt_v1.json"},
);
chargedEWInput.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_input_map_v1.py","docs/research/electron-neutron-beta-ew-input-fermion-2026-10-22.md");
chargedEWInput.hintKeys.subjects.push("electroweak_input_scheme","GF_MW_alphabar","FJ_tadpole","bare_parameter_conversion","mixed_input_refusal");

const chargedEWFermion = make("electron.matching.charged_derivative_closed_fermion_input_class",
  "Charged dipole closed-fermion two-point and input completion",
  "The declared hybrid scheme has a computed closed-fermion W/H/source/input class with UV, tadpole and corresponding Wilson-running cancellations; remaining bosonic and open-line finite EW classes are uncomputed.",
  "diagnostic", "derived_relation", [
    {id:"charged_d7_closed_fermion_finite_input_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"H_F=[-\\Pi^R_F(0)+\\tfrac12\\Re\\Pi^R_F(M_W^2)]/M_W^2,\\quad \\Delta C_{Q,F}=C_D^{(0)}H_Fd_D",
      computableExpression:null,inputSymbols:["GF_MW_alphabar_dependent_parameters","charged_dipole_parameter_counterterm","closed_fermion_W_H_kinetic_and_tadpole_integrals","ordered_complete_D_tree_source"],
      outputSymbols:["computed_closed_fermion_finite_boundary","required_bosonic_openline_EW_vectors"]},
    {id:"charged_d7_closed_fermion_UV_and_scale_identity_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta C_{eW,F}/C_{eW}=-(\\delta Z_{H,F}+\\delta Z_{W,F})/2,\\quad \\partial_{\\log\\mu}H_F+\\gamma_{C,F}=0",
      computableExpression:null,inputSymbols:["closed_fermion_W_H_kinetic_and_tadpole_integrals","same_bare_mass_identity","Warsaw_MSbar_CeW_no_factored_g"],
      outputSymbols:["closed_fermion_UV_tadpole_scale_checks"]},
  ],[
    "One closed SM fermion loop, linear target EW-scale CeW and leading D7 light power. Top/massless-partner color weight3 and remaining massless doublet weight9; light Yukawa/mass-squared terms are excluded, not an uncertainty estimate.",
    "Pi(q2) and Higgs kinetic/tadpole poles are independently derived and checked by exact traces and parameter quadrature. Pole-MW and GF-derived v/g2 counterterms use explicit FJ source attachments; arbitrary W-field factors cancel without needing their finite value.",
    "Tadpole coefficients -2+1+1 cancel with the dipole-H source present. Missing source, pole-mass or CeW counterterms and mixed archived/target inputs fail controls; d-dimensional epsilon/pole terms are retained.",
    "Fermionic Warsaw coefficient pole follows W/H kinetic poles, not fitting the desired cancellation. The closed-fermion scale log cancels its corresponding CeW running; no full EW gauge or scale cancellation is claimed.",
    "Finite relative H_F=.000714194064313876 at declared muH is a bounded class, not a matched physical CD or rate. Remaining bosonic two-point/input, vertices, fields, boxes, contacts, mixing/CKM and archive finite source conversion are REQUIRED and uncomputed.",
    "Known complete-D/mass/derivative-EV source maps are retained once, with no products of one-loop corrections. Full W/B/2GeV numerical vectors remain absent, pure-QCD zero stays in its exact prior scope, and no neutral/nuclear/solar factor transfer follows.",
  ]);
chargedEWFermion.units=[
  {symbol:"CeW",unit:"GeV^-2",quantity:"Warsaw_MSbar_EW_scale_source_no_factored_g",dimensionSignature:"energy^-2"},
  {symbol:"CD",unit:"GeV^-3",quantity:"complete_charged_derivative_source",dimensionSignature:"energy^-3"},
  {symbol:"PiW",unit:"GeV^2",quantity:"defined_W_two_point_scalar",dimensionSignature:"energy^2"},
  {symbol:"tau",unit:"GeV^3",quantity:"effective_potential_first_derivative",dimensionSignature:"energy^3"},
  {symbol:"H_F",unit:"1",quantity:"computed_class_relative_amplitude_not_full_matching",dimensionSignature:"1"},
];
chargedEWFermion.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-input-fermion-2026-10-22.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_fermion_input_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_fermion_receipt_v1.json"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_fermion_boundary_v1.json"},
  {kind:"literature_ref",id:"https://arxiv.org/pdf/1607.07352v2"},
  {kind:"literature_ref",id:"https://arxiv.org/pdf/1312.2014v5"},
);
chargedEWFermion.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_fermion_input_v1.py","docs/research/electron-neutron-beta-ew-input-fermion-2026-10-22.md");
chargedEWFermion.hintKeys.subjects.push("closed_fermion_matching","FJ_source_tadpole_cancellation","EW_input_counterterms","CeW_MSbar_kinetic_pole","remaining_EW_classes");

const bosonicWTwoPoint = make("electron.matching.bosonic_W_Rxi_FJ_two_point",
  "Bosonic W two-point function with Rxi and FJ pole checks",
  "The full bosonic transverse W diagram and one-point set has an independently checked momentum-dependent function, a UV-finite two-point subtraction and bounded massive-gauge pole tests.",
  "diagnostic", "derived_relation", [
    {id:"bosonic_W_d_dimensional_parameter_kernel_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Pi_B(q^2)=\\frac{g_2^2}{16\\pi^2}\\sum_D\\int_0^1dx[ K_D/\\epsilon+J_D-K_D\\log(\\Delta_D/\\mu^2-i0)]",
      computableExpression:null,inputSymbols:["GF_MW_alphabar_dependent_parameters","linear_Rxi_massive_gauge","exact_d_Lorentz_networks","complete_bosonic_W_diagram_inventory"],
      outputSymbols:["bosonic_W_momentum_function","bosonic_FJ_one_point_function"]},
    {id:"bosonic_W_FJ_pole_UV_identity_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta_\\xi K_{FJ}=-(\\xi-1)(1+c^2)(q^2-M_W^2)/2,\\quad \\operatorname{UV}\\Pi_R=0",
      computableExpression:null,inputSymbols:["bosonic_W_momentum_function","bosonic_FJ_one_point_function","same_bare_mass_identity"],
      outputSymbols:["bosonic_W_renormalized_two_point","bosonic_FJ_pole_gauge_checks"]},
  ],[
    "Same GF-MW-alphabar/FJ/Warsaw-MSbar inputs; MZtree91.63392645885284GeV is dependent while91.1876GeV is matching scale. No archived g/v or extra neutral pole substitution.",
    "Complete VV,VS,scalar,ghost and gauge/scalar seagull set, plus H/Goldstone/vector/ghost one-points, in conventional linearRxi with xiA1 and common massive xi>0. Finite tests xi=.5,1,2 do not claim arbitrary photon gauge or xi0.",
    "Exact paired-index Lorentz networks and d-dimensional angular moments retain epsilon/pole terms. Integer-component contractions, independent parameter quadrature and primary DennerB4 functions agree; no numerical dimension fit.",
    "Pole/MS-internal-field subdiagram has zero UV; the FJ pole UV identity is exact and finite on-shell values agree for three gauges, with unphysical absorptive cancellation. This is not full off-shell BRST closure or an observable.",
    "Ghost/seagull omission fails the pole gauge check. The reference OCR lost a numerator2; retained visual page fixes2/3 without changing the independently contracted kernel.",
  ]);
bosonicWTwoPoint.units=[{symbol:"PiW",unit:"GeV^2",quantity:"bosonic_transverse_W_two_point_scalar",dimensionSignature:"energy^2"},
  {symbol:"tau",unit:"GeV^3",quantity:"bosonic_effective_one_point_derivative",dimensionSignature:"energy^3"},
  {symbol:"xi",unit:"1",quantity:"common_positive_massive_gauge_parameter",dimensionSignature:"1"}];
bosonicWTwoPoint.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-boson-intake-2026-10-22.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-boson-2026-10-22.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_boson_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_boson_tensor_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_boson_receipt_v1.json"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_boson_exact_rows_v1.json"},
  {kind:"literature_ref",id:"https://arxiv.org/pdf/0709.1075v1"});
bosonicWTwoPoint.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_boson_v1.py","docs/research/electron-neutron-beta-ew-boson-2026-10-22.md");
bosonicWTwoPoint.hintKeys.subjects.push("bosonic_W_selfenergy","Rxi_gauge","FJ_Nielsen_pole_check","exact_d_Lorentz_network");

const bosonicChargedProjection = make("electron.matching.charged_derivative_bosonic_input_source_projection",
  "Bosonic charged finite-part projection with explicit UV remainder",
  "Calculated W/input and covariant-source functions supply a finite-part slice whose nonzero local UV/scale residue and gauge dependence remain explicit requirements on the missing amplitude classes.",
  "diagnostic", "derived_relation",[
    {id:"charged_bosonic_two_point_source_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"H_{B,slice}=\\operatorname{FP}\\{[-\\Pi_B(0)+\\tfrac12\\Re\\Pi_B(M_W^2)]/M_W^2+R_{source}(0)\\}",
      computableExpression:null,inputSymbols:["bosonic_W_momentum_function","bosonic_FJ_one_point_function","charged_dipole_parameter_counterterm","covariant_dipole_source_bubbles"],
      outputSymbols:["bosonic_charged_finite_part_slice","bosonic_charged_required_UV_remainder"]},
    {id:"charged_bosonic_UV_remainder_v1",role:"residual",operatorKind:"noncomputable_reference",
      displayLatex:"\\mathcal R_B=-[6C^2(\\xi-1)+4C\\xi+38C-\\xi-4]/(8C),\\quad C=c^2",
      computableExpression:null,inputSymbols:["bosonic_charged_finite_part_slice","Warsaw_CeW_diagonal_bosonic_MS_counterterm"],
      outputSymbols:["required_openline_box_contact_mixing_completion"]},
  ],[
    "The hW,charged-scalar/neutral and nonlinear two-vector source bubbles have calculated action phases and tensor contractions. FJ W-loop/parameter/dipole-H tadpole coefficients -2+1+1 cancel; proper muon remainder stays symbolic and cancels only from the charged parameter sum.",
    "The known full diagonal bosonic CeW-MS counterterm is independently fixed by the RGE. After it, the local UV residue is NONZERO and gauge dependent. No free physical counterterm is invented to force this slice to zero.",
    "Finite-part projection is not a standalone renormalized charged amplitude. Its scale derivative plus known CeW running leaves twice the recorded UV residue; remaining loop/mixing/counterterm classes and LEFT subtraction/running are required.",
    "The fixed-gauge numerical slice, or its sum with the closed-fermion class, is NOT a full physical CD correction, rate or universal factor. Open quark/lepton vertices/fields,boxes,dipole contacts on open lines,other mixing/CKM/input/archive source conversion remain uncomputed.",
    "Physical/EV18 coefficient maps and treeEV shifts occur once, with no loop*loop products or extra mass descendant. Full W/B/2GeV vector remains absent; previous pure-QCD zero is not extended; no neutral/nuclear/solar transfer.",
  ]);
bosonicChargedProjection.units=[{symbol:"CD",unit:"GeV^-3",quantity:"ordered_complete_charged_derivative_source",dimensionSignature:"energy^-3"},
  {symbol:"H_B_slice",unit:"1",quantity:"finite_part_of_incomplete_amplitude_slice",dimensionSignature:"1"},
  {symbol:"R_B",unit:"1",quantity:"nonzero_local_UV_remainder_per_g2_squared_loop",dimensionSignature:"1"}];
bosonicChargedProjection.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-boson-2026-10-22.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_boson_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_boson_report_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_boson_receipt_v1.json"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_boson_boundary_v1.json"});
bosonicChargedProjection.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_boson_report_v1.py","docs/research/electron-neutron-beta-ew-boson-2026-10-22.md");
bosonicChargedProjection.hintKeys.subjects.push("bosonic_finite_part_projection","unbalanced_UV_residue","covariant_dipole_source","remaining_openline_matching");

const chargedOpenAudit = make("electron.matching.charged_openline_UV_cancellation_audit",
  "Open-line charged UV audit with unresolved cancellation failure",
  "Routed d-dimensional lepton triple and contact contractions, alongside a provisional current/field ledger, expose a residual requiring reconciliation before finite matching can be admitted.",
  "diagnostic", "derived_relation", [
    {id:"charged_openline_failed_UV_ledger_v1",role:"residual",operatorKind:"noncomputable_reference",
      displayLatex:"R_B+R_q+R_\\ell+R_{box,UV}=-\\tfrac12,\\quad R_{remaining,required}=+\\tfrac12",
      computableExpression:null,inputSymbols:["bosonic_charged_required_UV_remainder","routed_openline_gauge_audit","required_source_contacts"],
      outputSymbols:["unresolved_charged_UV_cancellation_failure"]},
  ], [
    "Same GF-MW-alphabar/FJ/Warsaw-MSbar inputs, xiA1 and common positive massive xi; only the mass-independent massless physical-D gauge reference is audited. Top/GIM, mass/Yukawa, CKM and full W/B remainders stay required.",
    "Exact d-dimensional trace pairings are checked by independent Clifford matrices in four and six dimensions. The external W enters the contact: internal L=k-l and R=p+l; a wrong routing is retained as a rejected control.",
    "The provisional amplitude ledger FAILS UV closure with -1/2 per g²/(16pi² epsilon), independent of xi. The +1/2 entry is a required unknown, NOT a calculated counterterm or fitted missing diagram. Parent and new open-class normalization/inventory must be reconciled.",
    "Omitting the action-required lepton contacts falsely gives zero UV residue. Closure alone cannot authorize a topology omission. Current Slavnov checks and component tests do not authenticate the full amplitude.",
    "Common photon UV-minus-IR labels remain explicit. Full-EW gauge boxes are UV convergent at this order; their finite hard/soft replay is uncomputed. The 7/6 soft four-point UV entry is a consistency requirement from the frozen LEFT matrix, not an executed box integral.",
    "Finite divided-difference kernels are diagnostic audit outputs only; no admitted finite hard boundary, full physical CD, W/B/2GeV vector, neutral/detector/nuclear/solar shift or origin promotion follows. TreeEV maps are not redefined and no loop*loop feedback is inserted.",
  ]);
chargedOpenAudit.units=[{symbol:"R_open",unit:"1",quantity:"provisional_UV_residue_per_g2_loop",dimensionSignature:"1"},
  {symbol:"CD",unit:"GeV^-3",quantity:"complete_charged_derivative_coefficient",dimensionSignature:"energy^-3"}];
chargedOpenAudit.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-intake-2026-10-23.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-2026-10-23.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_open_trace_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_open_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_open_receipt_v1.json"});
chargedOpenAudit.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_open_v1.py","docs/research/electron-neutron-beta-ew-open-2026-10-23.md");
chargedOpenAudit.hintKeys.subjects.push("openline_UV_failure","dipole_contact_routing","unclosed_charged_matching");

const chargedSourceUVReconciliation = make("electron.matching.charged_internal_source_triangle_UV_reconciliation",
  "Internal-vector source triangle resolves the charged UV inventory failure",
  "A previously absent proper lepton triangle has an independently calculated tensor and charge factor; it removes the retained local UV residual in the declared mass-independent gauge projection.",
  "diagnostic", "derived_relation", [
    {id:"charged_internal_source_triangle_UV_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"K_{int}=-4(d-2)/d,\\quad w_Z=-1/4,\\quad R_{new}=+1/2,\\quad R_{old}+R_{new}=0",
      computableExpression:null,inputSymbols:["internal_Z_dipole_source","ordinary_external_W_lepton_vertex","massless_physical_D_projection"],
      outputSymbols:["charged_gauge_UV_inventory_reconciliation"]},
  ], [
    "The omitted proper triangle has source vector l and two L fermions p-l,k-l; the external W is at an ordinary vertex inside that loop. It is distinct from exchange across an external-W dipole, triple-gauge emission and source contacts.",
    "Exact d-dimensional numerator coefficient -4(d-2)/d and independent Pauli/source factors W1 +1/4,W2 -1/4,Z -1/4,photon0 give +1/2. Independent d4/d6 Clifford matrices check the raw eight-gamma numerator; no inferred +1/2 counterterm, phase tuning or symmetry-factor removal.",
    "The retained old -1/2 receipt stays unchanged. Corrected full-EW UV sum is zero only in the mass-independent massless physical-D gauge reference. Required source contacts remain present. Omitting the new topology, halving/doubling it or flipping its phase fails the cancellation.",
    "Independent unbroken SU2 and hypercharge source-renormalization projections sum to zero with the fixed Warsaw diagonal counterterm. Explicit scalar-L/scalar-W exchange, source seagull/bubble and field terms yield an exact broken-input bridge; Higgs-field and physical GF vev counterterms are not equated by assumption.",
    "No new finite matching function is evaluated. Finite hard/LEFT box replay, GIM/CKM, mass/Yukawa, full W/B mixing, archive conversion and physical2GeV/hadronic matching remain open. UV reconciliation is not a full off-shell BRST matrix, physical CD, rate, detector/nuclear/solar correction or certification.",
  ]);
chargedSourceUVReconciliation.units=[{symbol:"K_internal",unit:"1",quantity:"d_dimensional_projected_UV_numerator",dimensionSignature:"1"},
  {symbol:"R_new",unit:"1",quantity:"UV_residue_per_g2_loop",dimensionSignature:"1"}];
chargedSourceUVReconciliation.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-source-reconciliation-2026-10-23.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-reconciliation-intake-2026-10-23.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_source_reconcile_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_source_reconcile_checks_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_source_reconcile_receipt_v1.json"});
chargedSourceUVReconciliation.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_source_reconcile_v1.py","docs/research/electron-neutron-beta-ew-source-reconciliation-2026-10-23.md");
chargedSourceUVReconciliation.hintKeys.subjects.push("internal_source_triangle","charged_UV_reconciliation","unbroken_source_renormalization");

const chargedBilocalSoft = make("electron.matching.charged_dipole_Fermi_bilocal_soft_kernel",
  "Electron-photon dipole and Fermi bilocal charged soft kernel",
  "The neutral photon component of the same CeW action is a second tree LEFT source whose product with the Fermi operator supplies a separately calculated local charged derivative counterterm.",
  "diagnostic", "derived_relation", [
    {id:"charged_dipole_Fermi_bilocal_pole_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"K_{\\gamma F}(d)=-2(5d-12)/(3d),\\quad K_{\\gamma F}(4)=-4/3",
      computableExpression:null,inputSymbols:["electron_photon_dipole_LEFT_coefficient","ordered_Fermi_LEFT_coefficient","e"],
      outputSymbols:["bilocal_charged_physical_D_UV_kernel"]},
  ], [
    "The tree source is C_eGamma=(v/sqrt2)(c CeB-s CeW), with C_SM=-g²Vud/(2MW²). Only the direct CeW hard column is calculated. No neutral radiator, electron-observation coefficient or independent CeB boundary is imported.",
    "The UV kernel multiplies e C_eGamma C_SM/(16pi² epsilon). On the direct CeW tree boundary e C_eGamma C_SM/(e²CD)=-1/4, so its physical-D pole is +1/3. It is a bilocal source, not a loop*loop term or a fitted local counterterm.",
    "The frozen local-D ADM remains unchanged: its full QED pole is -1/3. The direct-source cancellation with the bilocal +1/3 is not a generally vanishing ADM; independent coefficients must stay separate in future transport.",
    "Exact ordered local-D soft rows reproduce the frozen kernel in all18 derivative ranks before P4/EOM. The full local/bilocal soft UV vector cancels the calculated hard IR vector. EV and EOM-origin rows remain explicit; no physical2GeV or full off-shell matrix is supplied.",
  ]);
chargedBilocalSoft.units=[{symbol:"C_eGamma",unit:"GeV^-1",quantity:"LEFT_electron_photon_dipole_coefficient",dimensionSignature:"energy^-1"},
  {symbol:"C_SM",unit:"GeV^-2",quantity:"ordered_Fermi_coefficient",dimensionSignature:"energy^-2"},
  {symbol:"CD",unit:"GeV^-3",quantity:"charged_derivative_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"K_gammaF",unit:"1",quantity:"bilocal_UV_kernel",dimensionSignature:"1"}];
const chargedGaugeFinite = make("electron.matching.charged_massless_gauge_finite_hard_soft_block",
  "Ordered massless charged gauge finite block with explicit hard-soft matching",
  "Calculated boxes and covariant source contacts cancel the retained gauge dependence and admit a bounded finite physical-D gauge projection in the fixed scheme.",
  "diagnostic", "derived_relation", [
    {id:"charged_massless_gauge_finite_block_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"[\\delta C_D/C_D^{tree}]_{gauge,massless}=H_G=0.00612780635001781936",
      computableExpression:null,inputSymbols:["GF","MW_pole","alphabar_full_EW","MH","muH","ordered_CeW_source","bilocal_charged_physical_D_UV_kernel"],
      outputSymbols:["bounded_charged_gauge_finite_block"]},
  ], [
    "Same GF-MW-alphabar/FJ/Warsaw-MSbar inputs; MZtree is dependent. External light masses/Yukawas vanish only in this gauge reference; MW,MZ,MH remain finite. No g/v archive mix, extra mass descendant or coefficient retuning.",
    "All charged/neutral source boxes, both quark source-contact orderings and shifted longitudinal numerator/denominator terms are calculated. The added internal-Z source triangle has finite 1/4-(1/2)log(MZ²/mu²) before g²/(16pi²).",
    "The complete gauge sum agrees at xi=.5,1,2 while its individual terms vary. Independent d4/d6 matrices, master quadrature/limits, all18 hard-IR/soft-UV rank rows, loop-routing equality and fixed-source scale balance pass; these are diagnostic checks, not a full BRST certificate.",
    "Laurent expansion retains d-dependent Clifford coefficients and output EA/EB ranks before final P4/EOM. TreeEV inverse-transpose maps apply once and loop-generated EV feedback is higher order. Early d4, omitted bilocal/box/contact, missing longitudinal shifts or treeEV translation fail controls.",
    "Only the bounded ordered massless gauge physical-D component is admitted. Full mass/flavor/CKM, independent W/B/mixing, archive conversion, physical2GeV and hadronic matching remain open. This is not a full physical CD correction, neutron multiplier, rate, detector/nuclear/solar shift or origin promotion.",
  ]);
chargedGaugeFinite.units=[{symbol:"H_G",unit:"1",quantity:"bounded_finite_gauge_matching_component",dimensionSignature:"1"},
  {symbol:"GF",unit:"GeV^-2",quantity:"independent_muon_normalized_Fermi_input",dimensionSignature:"energy^-2"},
  ...["MW_pole","MH","muH"].map(symbol=>({symbol,unit:"GeV",quantity:"EW_input_or_matching_scale",dimensionSignature:"energy"})),
  {symbol:"CD",unit:"GeV^-3",quantity:"charged_derivative_coefficient",dimensionSignature:"energy^-3"}];
for(const badge of [chargedBilocalSoft,chargedGaugeFinite]){
  badge.sourceRefs.push(
    {kind:"doc",path:"docs/research/electron-neutron-beta-ew-finite-fourpoint-2026-10-23.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-ew-finite-bilocal-admission-2026-10-23.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_fourpoint_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_fourpoint_trace_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_fourpoint_receipt_v1.json"});
  badge.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_fourpoint_v1.py","docs/research/electron-neutron-beta-ew-finite-fourpoint-2026-10-23.md");
}
chargedBilocalSoft.hintKeys.subjects.push("dipole_Fermi_bilocal","distinct_LEFT_sources","charged_soft_counterterm");
chargedGaugeFinite.hintKeys.subjects.push("finite_charged_gauge_block","hard_soft_cancellation","Rxi_gauge_scan","ordered_EV_matching");
chargedBilocalSoft.assumptions.push("Photon coordinate is A_SM with D=partial-ieQ A_SM. In legacy A_LEFT=-A_SM both C_eGamma and K_gammaF change sign: K_LEFT=+4/3 and the direct-tree ratio is +1/4. Their product and H_G are invariant; never combine only one sign conversion.");
for(const badge of [chargedBilocalSoft,chargedGaugeFinite]) badge.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-photon-coordinate-2026-10-23.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_photon_coordinate_v1.py"});

const independentCeBCharged = make("electron.matching.independent_CeB_charged_gauge_column",
  "Independent CeB charged massless gauge matching column",
  "A zero charged tree branch generates a separately calculated one-loop charged coefficient through its neutral/scalar source diagrams and off-diagonal source renormalization.",
  "diagnostic", "derived_relation", [
    {id:"independent_CeB_charged_finite_column_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta C_{D,B}=N_D C_{eB}H_B,\\quad N_D=-2\\sqrt2 V_{ud}/M_W,\\quad H_B=-0.00128192608608916383",
      computableExpression:null,inputSymbols:["CeB_EW","GF","MW_pole","alphabar_full_EW","muH","ordered_physical_D_scheme"],
      outputSymbols:["bounded_independent_CeB_charged_gauge_component"]},
  ], [
    "Independent EW CeB has no charged-W tree source and no nonlinear B-field-strength contact. The nonzero SM W-neutral-vector-charged-scalar seagull is retained. Normalization is per N_D*CeB, never divided by a vanishing B tree amplitude.",
    "Action-derived scalar/triple/proper-source weights give loop UV +tanW/4, canceled by the fixed CeW<-CeB MS pole -tanW/4. Complex-doublet and real-scalar actions and an independent unbroken source inventory agree; no inferred finite counterterm.",
    "The CeB photon/Fermi product source has ratio +s*c/4 per g²*N_D*CeB in A_SM. Its soft UV -s*c/3 cancels the hard-box IR partner with the separate LEFT counterterm; local-D running is preserved. In A_LEFT both dipole coefficient and odd-photon kernel flip sign.",
    "Finite source and box terms agree at xi=.5,1,2 and with an analytic mass-master sum. Scale closure includes both off-diagonal SMEFT mixing and LEFT bilocal running. Exact d/EV rational terms and all18 soft/IR rank rows are retained.",
    "Only the same ordered massless gauge physical-D component is calculated. Massive/flavor/CKM/Yukawa, other mixing/off-shell rows, archive conversion and hadronic/observable gates remain open. No full physical W/B or2GeV vector, detector/nuclear/solar transfer or origin promotion.",
  ]);
independentCeBCharged.units=[{symbol:"CeB_EW",unit:"GeV^-2",quantity:"independent_Warsaw_CeB_at_EW_boundary",dimensionSignature:"energy^-2"},
  {symbol:"N_D",unit:"GeV^-1",quantity:"common_charged_source_normalization",dimensionSignature:"energy^-1"},
  {symbol:"CD",unit:"GeV^-3",quantity:"charged_derivative_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"H_B",unit:"1",quantity:"bounded_CeB_gauge_matching_column",dimensionSignature:"1"}];
const boundedEWSourceMatrix = make("electron.matching.bounded_CeW_CeB_charged_photon_source_matrix",
  "Bounded independent EW CeW/CeB charged and photon source matrix",
  "The two EW Wilson inputs map into the charged gauge component and tree photon source with distinct columns; the mixed-accuracy source map does not supply a full physical transport vector.",
  "diagnostic", "derived_relation", [
    {id:"bounded_EW_two_input_source_matrix_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\binom{C_D/N_D}{C_{e\\gamma}^{SM}/(v/\\sqrt2)}=\\begin{pmatrix}1+H_W&H_B\\\\-s&c\\end{pmatrix}\\binom{C_{eW}}{C_{eB}}",
      computableExpression:null,inputSymbols:["CeW_EW","CeB_EW","bounded_charged_gauge_finite_block","bounded_independent_CeB_charged_gauge_component"],
      outputSymbols:["bounded_EW_charged_photon_source_matrix"]},
  ], [
    "The charged row has one-loop gauge accuracy and the photon row tree accuracy only. The augmented normalized matrix has rank2; the charged row alone is rank1 and cannot identify two coefficients. H_W is not multiplied onto CeB.",
    "All coefficients are independent EW-boundary inputs. Apply a separately authenticated high-scale U once; the off-diagonal pole is not an extra running-induced CeW logarithm. High-scaleB0 retains induced EW CeB and differs from EW CeB=0.",
    "Legacy A_LEFT flips the entire photon row plus the odd-photon kernel, leaving the charged row/product invariant. The old local-D matrix and all failed/reconciled/final receipts remain unchanged.",
    "The archived U/B0 maps and induced eB are protected evidence, not inputs to a new numeric high-scale vector. Finite archive/source conversion, joint transport/truncation, full mass/flavor/mixing and physical2GeV/hadronic gates remain open; no observable or geometric-origin authority.",
  ]);
boundedEWSourceMatrix.units=[...independentCeBCharged.units,
  {symbol:"CeW_EW",unit:"GeV^-2",quantity:"independent_Warsaw_CeW_at_EW_boundary",dimensionSignature:"energy^-2"},
  {symbol:"C_eGamma_SM",unit:"GeV^-1",quantity:"tree_photon_dipole_source_in_A_SM",dimensionSignature:"energy^-1"},
  {symbol:"v",unit:"GeV",quantity:"dependent_G_F_vev",dimensionSignature:"energy"}];
for(const badge of [independentCeBCharged,boundedEWSourceMatrix]){
  badge.sourceRefs.push(
    {kind:"doc",path:"docs/research/electron-neutron-beta-ew-CeB-intake-2026-10-23.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-ew-CeB-matrix-2026-10-23.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_ceb_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_ceb_checks_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_ceb_receipt_v1.json"});
  badge.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_ew_ceb_v1.py","docs/research/electron-neutron-beta-ew-CeB-matrix-2026-10-23.md");
}
independentCeBCharged.hintKeys.subjects.push("independent_CeB","offdiagonal_Warsaw_counterterm","CeB_bilocal_soft_source");
boundedEWSourceMatrix.hintKeys.subjects.push("independent_EW_sources","mixed_accuracy_matrix","highscale_B0_separation");

const closedInputBottomMass = make("electron.matching.closed_input_CKM_unitary_bottom_mass_increment",
  "CKM-unitary closed-input bottom-mass increment with a separate weak product source",
  "An unequal-mass chiral W-loop calculation subtracts the frozen massless-partner closed-input class and distinguishes a hard mass-squared projection from its light-bottom weak-current product.",
  "diagnostic", "model", [
    {id:"closed_input_CKM_mass_increment_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta H_{cl}^{hard}=\\frac{g^2N_c}{16\\pi^2M_W^2}[-\\Delta\\Phi(0)+\\tfrac12\\Re\\Delta\\Phi(M_W^2)+(1-w)\\Phi(0;0,m_b^2)]",
      computableExpression:null,inputSymbols:["mb_symbolic_GeV","Vtb_abs_squared","GF","MW_pole","mt","muH","frozen_closed_input_reference"],
      outputSymbols:["closed_input_mass_increment","separate_light_weak_product_source"]},
  ], [
    "Closed-input mass increment only. The full CKM-unitary three-generation sum retains light u/c-to-bottom terms; mb is symbolic/external and numerical grids are diagnostic controls rather than empirical mass/CKM inputs.",
    "Subtracts H_F(mt,0) exactly; mb=0 gives zero for every unitary flavor weight. Independent Vud, GF-MW-alphabar/FJ/Warsaw-MSbar and the frozen gauge source matrix remain separate.",
    "The mb² weak-current product is a higher-light-order source of dimension-nine product origin, with its projected MS pole and soft subtraction explicit. It does not replace the leading massless D7 ADM or close a complete D9/EV basis.",
    "The bottom Yukawa source pole and FJ tadpole/input/source cancellation accompany the W two-point function. The hard scale derivative plus the SMEFT bottom-Yukawa beta increment equals the LEFT weak-product beta increment.",
    "CeB is zero at one loop only for this closed-input tree-factor class. Massive open-line flavor/Goldstone/Higgs/CKM-counterterm, off-shell/source and photon matching remain uncomputed.",
    "No open-flavor completion, full physical W/B or2GeV vector, archive conversion, neutron/nuclear/solar transfer or origin promotion is admitted.",
  ]);
closedInputBottomMass.units=[
  {symbol:"mb_symbolic_GeV",unit:"GeV",quantity:"external_symbolic_bottom_mass_deformation",dimensionSignature:"energy"},
  {symbol:"Vtb_abs_squared",unit:"1",quantity:"unitary_flavor_weight",dimensionSignature:"1"},
  {symbol:"closed_input_mass_increment",unit:"1",quantity:"bounded_closed_input_matching_increment",dimensionSignature:"1"}];
closedInputBottomMass.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-tb-mass-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-tb-mass-result-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_tb_mass_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_tb_mass_receipt_v1.json"}];
closedInputBottomMass.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ew_tb_mass_v1.py",
  "docs/research/electron-neutron-beta-ew-tb-mass-result-2026-10-24.md"];
closedInputBottomMass.hintKeys.subjects.push("CKM_unitarity","closed_input_mass_increment","higher_light_order_weak_product");
closedInputBottomMass.equations.push({id:"closed_input_FIRST_mb2_hard_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
  displayLatex:"\\Delta H_{cl,hard}^{[m_b^2]}=\\frac{g^2N_c m_b^2}{16\\pi^2M_W^2}[wK_t+(1-w)K_l]",
  computableExpression:null,inputSymbols:["mb_symbolic_GeV","Vtb_abs_squared","GF","MW_pole","mt","muH"],
  outputSymbols:["retained_first_mb2_hard_closed_input_increment"]});
closedInputBottomMass.assumptions.push("Power-counting qualification: only the FIRST mb² coefficient is retained as hard matching. The exact finite-mass deformation minus the declared light-light product is a diagnostic control; tb has further mb⁴ lnmb soft regions requiring higher-order products. No all-orders hard matching is claimed.");
closedInputBottomMass.sourceRefs.push({kind:"doc",path:"docs/research/electron-neutron-beta-ew-tb-mass-power-counting-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_tb_mass_order_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_tb_mass_order_receipt_v1.json"});
closedInputBottomMass.units.push({symbol:"retained_first_mb2_hard_closed_input_increment",unit:"1",quantity:"first_mb_squared_closed_input_hard_projection",dimensionSignature:"1"});

const closedInputRegionProvenance = make("electron.matching.closed_input_b4_region_input_provenance",
  "Closed-input mb-fourth-power region and real-pole input provenance",
  "A d-dimensional region split distinguishes low-transfer soft source projections from real-pole input conversion and preserves a finite light-light rational term.",
  "diagnostic", "model", [
    {id:"closed_input_b4_soft_region_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"c_s(d)=-\\frac{(d-2)(a-z)+2z}{d(a-z)^2},\\quad\\Phi_s^{[b^2]}=b^2c_s(d)[1/\\epsilon+1-\\ln(b/\\mu^2)]",
      computableExpression:null,inputSymbols:["mt_squared","mb_squared","q_squared","mu_squared","d"],outputSymbols:["closed_input_b4_soft_region_diagnostic"]},
  ], [
    "The first-mb² hard coefficient and matching interpretation remain unchanged. This qualifies only the beyond-order region interpretation in the earlier addendum; original evidence remains immutable.",
    "A low-transfer LEFT source and real-pole electroweak INPUT conversion have different provenance. Not every light region is automatically a missing LEFT amplitude or a term to subtract as a weak product.",
    "At a=0,z>0 the soft d4 pole is zero but O(epsilon) times a pole leaves -b²/(2z); the hard region gives +b²/z and the full coefficient +b²/(2z). Premature d4 projection doubles the result.",
    "Full unitary w and1-w weights, separate region poles and fixed-source scale derivatives recombine. The diagnostic exports a two-point/input expansion, not a complete b4 Wilson coefficient, higher-order/EV basis or all-orders hard matching.",
    "Massive open-flavor/Goldstone/Higgs/CKM closure remains open. No physical W/B/2GeV vector, observable, archive or nuclear/neutral/solar transfer follows.",
  ]);
closedInputRegionProvenance.units=[
  ...["mt_squared","mb_squared","q_squared","mu_squared"].map(symbol=>({symbol,unit:"GeV^2",quantity:"squared_mass_or_invariant",dimensionSignature:"energy^2"})),
  {symbol:"d",unit:"1",quantity:"dimensional_regularization_dimension",dimensionSignature:"1"}];
closedInputRegionProvenance.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-b4-regions-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-b4-regions-result-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_b4_regions_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_b4_regions_receipt_v1.json"},
  {kind:"literature_ref",id:"https://arxiv.org/abs/hep-ph/9711391"},
  {kind:"literature_ref",id:"https://arxiv.org/html/1908.05295v3#S5.SS1"}];
closedInputRegionProvenance.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ew_b4_regions_v1.py",
  "docs/research/electron-neutron-beta-ew-b4-regions-result-2026-10-24.md"];

const openFlavorYukawaSource = make("electron.matching.open_flavor_gaugeless_Yukawa_source_pole_map",
  "Nondegenerate gaugeless Yukawa light-current source and pole-field map",
  "Action-admitted kinetic and chirality-flipping mass loops, full flavor pole states and a unitary MSbar source counterterm yield a bounded nondegenerate Yukawa current map.",
  "diagnostic", "model", [
    {id:"open_flavor_gaugeless_yukawa_light_source_map_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta J_{light}=-\\frac{Q_uVP_b(V^\\dagger P_tV)Q_d}{16\\pi^2}[y_t^2H_t+y_b^2H_b],\\quad H_m=\\frac58-\\frac34\\ln(m^2/\\mu^2)",
      computableExpression:null,inputSymbols:["mt_GeV","mb_external_GeV","v_GeV","mu_GeV","V_MSbar_unitary","light_subspace_convention"],
      outputSymbols:["gaugeless_light_current_source_pole_map"]},
  ], [
    "The admitted result is a gaugeless transverse Yukawa source/pole-field map, not a finite-g EW hard Wilson coefficient. The massive open-flavor gate remains open.",
    "Full kinetic and chirality-flip mass matrices, normalized pole-null vectors, an independent canonical-field/mass-rotation derivation and unitary MSbar source poles agree. Omitting mass or off-diagonal terms fails.",
    "The CKM beta check uses primary Eq51 heavy/light terms with exactly-degenerate light/light unitary rotations fixed0. This convention is explicit; no 0/0 mass-difference prescription or physical CKM fit is implied.",
    "A flavor tensor is not diagram admission: a candidate charged-scalar proper W+ triangle requires phi+ at both ends and is forbidden. The ordered tensor Vub Vtb* Vtd belongs to the mass/source/field map; w alone does not encode its phase.",
    "The exact Yd0 fixed-coordinate GIM control and the mb->0 nondegenerate mass-basis source map use different flavor coordinates. Comparing them requires finite source transport, not a false zero-continuity rule.",
    "Independent benchmark Vud, earlier closed-input and W/B gauge blocks remain unchanged. Finite conversion to a physical Vud is required before using this map; no physical rate, 2GeV, archive, nuclear/neutral/solar or certificate admission follows.",
  ]);
openFlavorYukawaSource.units=[
  ...["mt_GeV","mb_external_GeV","v_GeV","mu_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"mass_or_renormalization_scale",dimensionSignature:"energy"})),
  {symbol:"V_MSbar_unitary",unit:"1",quantity:"unitary_source_coordinate_matrix",dimensionSignature:"1"}];
openFlavorYukawaSource.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-yukawa-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-yukawa-result-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-gim-control-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_open_flavor_yukawa_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_open_flavor_gim_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_open_flavor_yukawa_receipt_v1.json"},
  {kind:"literature_ref",id:"https://arxiv.org/pdf/hep-ph/9810350"}];
openFlavorYukawaSource.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ew_open_flavor_yukawa_v1.py",
  "docs/research/electron-neutron-beta-ew-open-flavor-yukawa-result-2026-10-24.md"];

const finiteGOpenFlavor = make("electron.matching.open_flavor_finite_g_mass_dependent_source_subset",
  "Fixed-MW finite-g mass-dependent light-current/source subset",
  "A full-flavor W/Goldstone pole-field/source calculation isolates an ordered mass-dependent projection with exact gauge, UV and scale closure while keeping the universal field completion separate.",
  "diagnostic", "model", [
    {id:"finite_g_ordered_mass_source_subset_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"C_{mass}=\\frac{g^2}{16\\pi^2}\\sum_{m=t,b}\\left[\\frac{\\Delta f_W(m^2,\\xi)}4-\\frac{m^2}{2M_W^2}H(m^2,\\xi M_W^2)\\right]",
      computableExpression:null,inputSymbols:["mt_GeV","mb_external_GeV","MW_pole_GeV","GF","mu_GeV","xi","unitary_MSbar_source_convention"],
      outputSymbols:["bounded_finite_g_ordered_mass_source_coefficient"]},
  ], [
    "Only the mass-dependent ordered-flavor light-current/external-field/MSbar-source subset at fixed heavy MW is admitted. The flavor-universal charged-field term is gauge dependent and NOT admitted here.",
    "Action-master algebra proves (M-C)DeltaL=2a[H(a,C)-H(a,M)]; independent Clifford and parameter integrals, full normalized pole embeddings and canonical/mass-rotation paths agree. No pinch or finite counterterm is fitted to a gauge scan.",
    "The ordered UV source pole and unitary CKM beta are the parent Yukawa ones; W mass differences have zero UV pole. Gauge/UV/scale closure applies to the stated projection, not a full semileptonic amplitude or complete EW hard Wilson coefficient.",
    "The same-coordinate gaugeless result is a control and is replaced by the finite-g projection; adding both duplicates a contribution. Gaugeless control takes MW and g to0 together at fixedv.",
    "The exact Yd0 and nondegenerate mb->0 prescriptions require the documented unitary flavor-coordinate transport. This is not physical-Vud conversion.",
    "A specified calibration-process amplitude and finite physical-Vud/source conversion remain an explicit open gate. Do not append this map to neutron or installed W/B coefficients with the old independent Vud left unchanged.",
    "CeB tree-factor zero is class specific; other CeB Yukawa/source terms remain open. Full massive source/box/lepton, longitudinal/EOM/EV, universal gauge completion, physical W/B/2GeV/rate and nuclear/neutral/solar/certificate admission remain open.",
  ]);
finiteGOpenFlavor.units=[
  ...["mt_GeV","mb_external_GeV","MW_pole_GeV","mu_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"mass_or_matching_scale",dimensionSignature:"energy"})),
  {symbol:"xi",unit:"1",quantity:"Rxi_gauge_parameter",dimensionSignature:"1"},
  {symbol:"bounded_finite_g_ordered_mass_source_coefficient",unit:"1",quantity:"bounded_current_source_projection",dimensionSignature:"1"}];
finiteGOpenFlavor.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-finite-g-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-ew-open-flavor-finite-g-result-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_open_flavor_finite_g_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_open_flavor_finite_g_receipt_v1.json"},
  {kind:"literature_ref",id:"https://arxiv.org/pdf/hep-ph/0103046"}];
finiteGOpenFlavor.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ew_open_flavor_finite_g_v1.py",
  "docs/research/electron-neutron-beta-ew-open-flavor-finite-g-result-2026-10-24.md"];

const superallowedInputResponse = make("electron.input.superallowed_Vud_shared_current_response",
  "Superallowed Vud shared-current input Jacobian with unknown real extraction response",
  "A first-order calibration/held-out-neutron Jacobian cancels only genuinely shared current factors and retains process-specific corrections and the unknown two-input extraction row.",
  "diagnostic", "model", [
    {id:"superallowed_Vud_input_conditioning_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"y_C=2v+2c+2d_C+R_C\\kappa,\\quad y_N|_C=2(d_N-d_C)+(R_N-R_C)\\kappa",
      computableExpression:null,inputSymbols:["shared_real_current_factor","calibration_process_corrections","neutron_process_corrections","real_extraction_W_B_row"],
      outputSymbols:["conditioned_neutron_response_equation"]},
  ], [
    "The frozen independent Vud is the superallowed nuclear-beta value, not a neutron extraction. Independent gA/form factors, parent source maps and unpooled Rb/Cs remain unchanged.",
    "A common current cancels only under genuinely shared source/current, GF, matching and perturbative conventions. Process-dependent nuclear/radiative/extraction terms remain as dN-dC; unshared current factors leave cN-cC.",
    "The unknown real-extraction rate-response row x_real_W/B is not zero and is not replaced by an ideal endpoint. The general absolute neutron response is R_original-Gamma0*x_real.",
    "SM-extracted Vhat bias at fixed trueV is +x_real/2; underlying V shift at fixed Vhat is -x_real/2. Normalized asymmetries and shapes receive no scalar-V input shift.",
    "No physical Vud extraction, corrected neutron rate, coefficient limit, complete universal finite-g/EOM/EV matching or nuclear/solar transfer is admitted.",
  ]);
const idealFermiCalibration = make("electron.weak.ideal_allowed_Fermi_dipole_calibration_response",
  "Ideal allowed Fermi direct-tree dipole calibration-response kernel",
  "An external static vector matrix element and caller-specified kinetic endpoint give a finite-electron-mass spectrum/interference and a conditional input-response kernel without choosing an actual superallowed ensemble.",
  "diagnostic", "model", [
    {id:"ideal_Fermi_dipole_calibration_rate_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\frac{d\\Gamma}{N_F|V|^2dE}=pE\\nu^2-2r m_ep\\nu^3,\\quad K_F=-\\frac{2m_e\\int p\\nu^3dE}{\\int pE\\nu^2dE}",
      computableExpression:null,inputSymbols:["Q_kinetic_MeV","me_MeV","r_MeVMinus1","external_vector_nuclear_normalization"],
      outputSymbols:["ideal_calibration_KF_MeV","ideal_calibration_response_row"]},
  ], [
    "Q is caller specified, with E0=me+Q; beta+ Q is already the positron kinetic endpoint, not an unconverted atomic Q_EC. MF and absolute nuclear normalization remain external; no real transition is selected.",
    "The frozen complete-D rho/mu orientation is retained. Correct beta-/beta+ all-outgoing field-strength vertices give the same ideal plane-wave response; a naive fixed-q Dirac adjoint reverses the sign and is rejected.",
    "For positive r the ideal interference lowers the calibration rate: SM-extracted Vhat shifts down at fixed trueV, and underlying V shifts up at fixed Vhat. The conditional neutron rate subtracts the calibration row.",
    "Only direct-tree linear dipole, finite me and the allowed static vector source are calculated. Coulomb/radiation/recoil/atomic/EC/nuclear/extraction and induced-operator effects are uncomputed; an extra Gordon mass descendant is forbidden.",
    "Archived high-scale W/B rD rows are used unchanged only for qualified proxy composition. The current GF-MW EW tree row is separate; no finite archive/current conversion or newer W/B finite matching is applied.",
    "High-scaleB0 retains induced EW eB as nonfree. Existing neutron charge sensitivities, symbolic currents, covariance/remainders and unpooled electron branches remain; ideal endpoint rows are not physical superallowed or neutron corrections.",
  ]);
for(const badge of [superallowedInputResponse,idealFermiCalibration]){
  badge.units=[{symbol:"Q_kinetic_MeV",unit:"MeV",quantity:"caller_charged_lepton_kinetic_endpoint",dimensionSignature:"energy"},
    {symbol:"me_MeV",unit:"MeV",quantity:"electron_mass",dimensionSignature:"energy"},
    {symbol:"r_MeVMinus1",unit:"MeV^-1",quantity:"complete_direct_tree_leptonic_dipole_ratio",dimensionSignature:"energy^-1"},
    {symbol:"ideal_calibration_KF_MeV",unit:"MeV",quantity:"fractional_rate_response_per_inverse_energy_dipole",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-vud-fermi-input-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-vud-fermi-input-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_vud_input_response_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_vud_input_response_receipt_v1.json"},
    {kind:"literature_ref",id:"https://pdg.lbl.gov/2025/reviews/rpp2025-rev-vud-vus.pdf"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_vud_input_response_v1.py",
    "docs/research/electron-neutron-beta-vud-fermi-input-result-2026-10-24.md"];
}

const sameOrderAmplitudeInventory = make("electron.matching.same_order_charged_amplitude_inventory",
  "Nonoverlapping same-order charged-source and input amplitude inventory",
  "A row-level map distinguishes already retained H_W/H_B currents, fields and boxes from closed-fermion, ordered-mass source and physical-input boundaries.",
  "diagnostic","model",[
    {id:"charged_universal_field_overlap_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"U_{charged}^{later}=-g^2f_W(0,\\xi)/(32\\pi^2)=U_{charged}^{H_W}",
      computableExpression:null,inputSymbols:["frozen_HW_ordinary_current","finite_g_universal_charged_field"],
      outputSymbols:["exact_universal_field_overlap"]},
  ],[
    "H_W already contains the ordinary quark vertex/fields and WZ/Wgamma triple-current completion. Its universal charged field must not be added again from the later mass-dependent source packet.",
    "H_B uses its own independent source class. H_F and first-mb2 hard input have separate reference subtraction; b4 region and gaugeless packets are diagnostic overlaps, not additional coefficients.",
    "Eighteen typed rows retain amplitude, source column, loop/mass order, frozen provenance, IR, EOM/EV and overlap rules. D7 full18 derivative ranks and zero-epsilon EA/EB remain separate from new D6 E3.",
    "The inventory is not full massive/off-shell/BRST closure. Real Vud and NP GF response, archive finite Wilson conversion and physical W/B/2GeV matching remain unknown.",
  ]);
const smMuonHardInput = make("electron.input.SM_muon_hard_remainder_D6_EV",
  "SM muon-input hard remainder with explicit D6 Fermi evanescent subtraction",
  "New SM VLL boxes and two ordinary currents complete the real-pole W difference and SM coupling counterterm into a bounded gauge-closed leading-light-order input bridge.",
  "diagnostic","model",[
    {id:"SM_muon_hard_input_completion_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta_\\mu=[\\Re\\Pi_W(M_W^2)-\\Pi_W(0)]/M_W^2+2\\delta g_{MS}/g+V_{\\mu,hard}",
      computableExpression:null,inputSymbols:["same_scheme_W_two_point_difference","ordinary_massless_left_currents","SM_VLL_WZ_Wgamma_boxes","SM_g_counterterm","D6_QED_EV_subtraction"],
      outputSymbols:["SM_muon_hard_relative_input_remainder"]},
    {id:"SM_muon_same_bare_parameter_bridge_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta g/g_F=-\\Delta_\\mu/2,\\quad\\delta v/v_F=-\\Re(\\Pi_M+\\Pi_T)/(2M_W^2)+\\Delta_\\mu/2",
      computableExpression:null,inputSymbols:["SM_muon_hard_relative_input_remainder","FJ_pole_self_energy"],
      outputSymbols:["conditional_SM_parameter_bridge"]},
  ],[
    "Same GF-MW-alphabar/FJ/MSbar action and dependent tree MZ; external lepton masses and momenta vanish at leading Fermi order. Photon xiA=1 and common positive xiW=xiZ; closed fermions use frozen top/massless reference.",
    "NEW VLL boxes use E3=Gamma3-(16-4epsilon)Q, NDR b=1 with compensated evanescent insertions. Frozen source/eR D7 boxes and zero-epsilon EA/EB are unchanged.",
    "Hard Q UV +s2 and photon IR -s2 cancel; E3 IR +s2/4 matches the LEFT source CT. The physical Fermi QED beta is zero in this declared prescription.",
    "Independent Clifford/master/Denner controls, preregistered xi .5/1/2 and held-out1.7 gauge closure, and SM particle-count scale derivative 19/3 check the bounded result. Integer dimensions do not fit epsilon coefficients.",
    "The old charged-source proper-muon remainder coefficient is exactly zero. Delta_mu is not an extra H_W/H_B correction; the same-bare parameter bridge requires its explicit matching prescription and loop grade.",
    "Real Vud extraction, NP muon GF input response, archive Wilson/source conversion, physical neutron/nuclear/solar rates and full mass/EOM/BRST closure remain uncomputed; no proof or certificate promotion.",
  ]);
for(const badge of [sameOrderAmplitudeInventory,smMuonHardInput]){
  badge.units=[{symbol:"SM_muon_hard_relative_input_remainder",unit:"1",quantity:"relative_SM_hard_Fermi_input",dimensionSignature:"1"},
    {symbol:"mu_GeV",unit:"GeV",quantity:"matching_scale",dimensionSignature:"energy"},
    {symbol:"MW_pole_GeV",unit:"GeV",quantity:"real_W_pole_mass",dimensionSignature:"energy"},
    {symbol:"xi",unit:"1",quantity:"common_massive_Rxi_gauge",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-ew-unified-muon-input-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-ew-unified-muon-input-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ew_muon_input_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ew_muon_input_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1908.05295"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ew_muon_input_v1.py",
    "docs/research/electron-neutron-beta-ew-unified-muon-input-result-2026-10-24.md"];
}

const muonDirectGFInput = make("electron.input.muon_GF_direct_tree_finite_mass_response",
  "Finite-mass direct electron-W dipole muon input spectrum",
  "The signed electron-QeW source gives an analytic unpolarized muon electron spectrum, width response and normalized-shape derivative at leading Fermi order.",
  "diagnostic","model",[
    {id:"muon_direct_tree_finite_mass_spectrum_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"d\\Gamma/dx=G_F^2m_\\mu^5[2\\sqrt{x^2-4z}B-4rm_e\\sqrt{x^2-4z}C]/(192\\pi^3)",
      computableExpression:null,inputSymbols:["mmu_MeV","me_MeV","GF_MeVMinus2","r_MeVMinus1","x_2E_over_mmu"],
      outputSymbols:["muon_direct_tree_energy_spectrum","muon_direct_tree_normalized_shape_derivative"]},
    {id:"muon_direct_tree_GF_response_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"K_\\mu=-m_e g(z)/f(z),\\quad\\delta\\ln\\widehat G_F|_{G_F}=rK_\\mu/2,\\quad\\delta\\ln G_F|_{\\widehat G_F}=-rK_\\mu/2",
      computableExpression:null,inputSymbols:["mmu_MeV","me_MeV","r_MeVMinus1"],
      outputSymbols:["muon_direct_tree_width_response_MeV","ideal_muon_GF_bias"]},
  ],[
    "Muon rest frame, unpolarized initial muon, summed final spins and massless neutrinos; exact external charged masses with a leading 1/MW2 Fermi propagator and one real electron-QeW insertion.",
    "The crossed electron vertex is +i sigma^{rho a}q_rho PL with q=pe+kantinu=Pmu-pnumu. Both momentum and -me vector EOM terms belong to complete D; no duplicate descendant or static nuclear Fermi kernel.",
    "x=2Ee/mmu, z=me2/mmu2, B=x(3+3z-2x)-4z, C=x2-3x+3-z; f=1-8z+8z3-z4-12z2lnz and g=3+10z-18z2+6z3-z4+12zlnz. Literal me0 interference is zero.",
    "At the current independent EW CeW/CeB tree boundary Rmu=[-1.6338354306057520714,0] GeV2; direct CeB zero is only this class. The high-scale matrix and finite archive conversion are unauthenticated here.",
    "The historical muon width/EOM packets are preserved and reproduced at their original masses. Spinor/trace, Ward/Gordon, tensor moments, primitive and independent Dalitz controls verify the new analytic/differential kernel.",
    "Alpha*kappa radiation, induced operators, full source/input conversion and actual measurement/acceptance/shape response are typed unknown additions. No complete correction to measured GF, fit, coefficient bound or physical neutron/solar/detector transfer is admitted.",
  ]);
const jointMuonVudInputs = make("electron.input.joint_muon_GF_superallowed_Vud_neutron_Jacobian",
  "Joint muon GF and superallowed Vud input conditioning",
  "The first-order three-rate Jacobian distinguishes extracted parameter biases from a neutron normalization conditioned on the same measured GF and Vud calibration.",
  "diagnostic","model",[
    {id:"joint_muon_superallowed_neutron_conditioning_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"g=-a-d_\\mu-R_\\mu\\kappa/2,\\quad v=d_\\mu-c-d_C+(R_\\mu-R_C)\\kappa/2,\\quad y_N|_{\\mu,C}=2(d_N-d_C)+(R_N-R_C)\\kappa",
      computableExpression:null,inputSymbols:["primitive_muon_rate_response","real_superallowed_rate_response","neutron_rate_response","shared_GF_Vud_conventions","process_specific_amplitudes"],
      outputSymbols:["joint_GF_Vud_neutron_input_Jacobian","conditioned_neutron_normalization"]},
  ],[
    "Primitive rows share underlying GF and Vud coordinates. A universal four-fermion amplitude a and genuinely shared semileptonic current c are explicit; process-specific dmu,dC,dN are not assumed equal.",
    "GF-only conditioning leaves RN-Rmu. Holding the actual superallowed calibration too cancels the shared muon input and leaves RN-RC plus 2(dN-dC). Unshared currents leave 2(cN-cC).",
    "Actual RC_W/B and complete real Rmu_W/B remain unknown, not zero. Algebraic normalization cancellation does not calculate nuclear/radiative/induced process effects or change independent gA/form factors.",
    "Normalized neutron shapes and asymmetries receive no scalar GF/Vud shift; direct operator responses remain. Frozen high-scaleB0 induced eB and unpooled Rb/Cs branches are unchanged.",
    "The separate SM hard muon remainder is not added to H_W/H_B or multiplied into this tree kernel. Two one-loop factors and new finite EW maps on archived inputs are excluded; no physical rate/refit or certificate claim.",
  ]);
for(const badge of [muonDirectGFInput,jointMuonVudInputs]){
  badge.units=[{symbol:"mmu_MeV",unit:"MeV",quantity:"muon_mass_energy",dimensionSignature:"energy"},
    {symbol:"me_MeV",unit:"MeV",quantity:"electron_mass_energy",dimensionSignature:"energy"},
    {symbol:"r_MeVMinus1",unit:"MeV^-1",quantity:"complete_direct_electron_W_dipole_ratio",dimensionSignature:"energy^-1"},
    {symbol:"muon_direct_tree_width_response_MeV",unit:"MeV",quantity:"fractional_width_derivative_per_r",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-muon-gf-direct-input-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-muon-gf-direct-input-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_gf_response_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_muon_gf_response_receipt_v1.json"},
    {kind:"artifact",path:"scripts/research/data/electron_ew_dipole_muon_decay_input_receipt_v1.json"},
    {kind:"literature_ref",id:"https://physics.nist.gov/cuu/Constants/Table/allascii.txt"},
    {kind:"literature_ref",id:"https://pdg.lbl.gov/2025/reviews/rpp2025-rev-standard-model.pdf"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_muon_gf_response_v1.py",
    "docs/research/electron-neutron-beta-muon-gf-direct-input-result-2026-10-24.md"];
}

const firstElectronMassSource = make("electron.matching.first_electron_mass_source_EOM_boundary",
  "First electron-mass source boundary with independent D and mass-vector directions",
  "Massive independent states distinguish the fixed Gordon descendant from an allowed independent meVLL source; the factorizing closed-fermion class has a calculated zero in that independent row.",
  "diagnostic","model",[
    {id:"first_electron_mass_source_lift_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"D=G-M,\\quad M=m_eV_{LL},\\quad(C_D,C_M)_{D,M}\\mapsto(C_D,C_M-C_D)_{G,M}",
      computableExpression:null,inputSymbols:["complete_signed_derivative_source","electron_mass_spurion","massless_quark_weak_current"],
      outputSymbols:["nonredundant_D_mass_source_interface"]},
    {id:"closed_F_first_mass_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta_F^{D,M}=\\begin{pmatrix}H_F&0\\\\0&0\\end{pmatrix},\\quad\\Delta_F^{G,M}=\\begin{pmatrix}H_F&0\\\\-H_F&0\\end{pmatrix}",
      computableExpression:null,inputSymbols:["closed_SM_fermion_input_class","complete_signed_derivative_source"],
      outputSymbols:["bounded_closedF_first_mass_projection"]},
  ],[
    "First homogeneous light degree in momentum or me, massless external u,d and neutrinos, independent CeW/CeB; same positive Warsaw GF-MW-alphabar/FJ action and old ordered D7 EV scheme.",
    "D and meVLL are two independent physical directions. The fixed -meVLL Gordon descendant inside complete D is not a second matching coefficient; it does not prohibit an independent mass source globally.",
    "Unreduced crossed-scattering spin states have rank2 in both D/M and G/M and rank2 in D/G/M. They are synthetic algebra/rank states, never neutron endpoints or CKM inputs.",
    "The finite factorizing SM closed-fermion/input class gives [H_F,0] in D/M and [H_F,-H_F] in G/M. This zero applies only to that class; generic hard M_W/B and common mass/archive conversion remain unknown.",
    "Full18 derivative ranks plus explicit mass ranks1/3/5 survive Laurent expansion before P4/EOM; the separate old eighteen-dimensional coefficient/source inverse-transpose pairing is preserved.",
    "No actual GF/Vud extraction, physical neutron/nuclear/solar/detector rate, complete hard mass matching, proof or certificate promotion follows.",
  ]);
const electronMassBilocalSource = make("electron.matching.electron_mass_bilocal_photon_Fermi_source",
  "Completed first-me photon-dipole/Fermi source subtraction",
  "The derivative-origin, internal mass and dipole-induced electron field sources give a complete LEFT mass pole and constrain the independent W/B hard matching without promoting isolated gauge-dependent boxes.",
  "diagnostic","model",[
    {id:"electron_mass_bilocal_source_pole_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"K_M=5/3+4-3=8/3,\\quad K_D=-4/3,\\quad P_{LEFT}=\\begin{pmatrix}0&-c^2t_W/3\\\\0&2c^2t_W/3\\end{pmatrix}",
      computableExpression:null,inputSymbols:["full_derivative_photon_product_tensor","explicit_electron_mass_numerator","dipole_induced_electron_residue","local_D_mass_pole","frozen_W_B_photon_sources"],
      outputSymbols:["first_mass_LEFT_source_pole_matrix"]},
    {id:"electron_mass_hard_IR_source_completion_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"-17/3+3+8/3=0,\\quad\\Delta H_M^{boxes}(\\xi_W)=\\tfrac32\\ln\\xi_W",
      computableExpression:null,inputSymbols:["hard_photon_mass_boxes","lower_dimensional_kinetic_source_CT","LEFT_mass_source_subtraction"],
      outputSymbols:["ordered21_mass_IR_source_identity","failed_isolated_box_finite_gate"]},
  ],[
    "The real photon dipole and its conjugate give degree2 p2, me*pslash and me2 two-point sources whose on-shell half-residue has degree1 and UV -3. Omitting it leaves17/3 rather than8/3.",
    "The old D7 me_E3=antisymmetric rank3-6rank1 has zero epsilon additions, with new source pole1/6; it is not the D6 muon E3. All21 ordered IR/source residues cancel with the derived field counterterm and LEFT subtraction.",
    "Only the correlated direct CeW source direction has cancelling local/product D and M poles. This is not a zero ADM; independent M and the CeB product column remain nonzero.",
    "The isolated hard photon boxes FAIL finite xiW closure, with mass shift +(3/2)lnxiW. No finite counterterm is fitted; full lepton/gauge/Yukawa/Goldstone and induced-field/input completion remains required.",
    "SMEFT independent mass/current mixing U_W/U_B and finite hard M_W/B are unknown. Actual muon/superallowed responses and finite archive/source conversion remain unknown; no physical or certificate claim.",
  ]);
for(const badge of [firstElectronMassSource,electronMassBilocalSource]){
  badge.units=[{symbol:"me_GeV",unit:"GeV",quantity:"electron_mass_spurion",dimensionSignature:"energy"},
    {symbol:"CD_CM",unit:"GeV^-3",quantity:"D7_complete_derivative_or_mass_source",dimensionSignature:"energy^-3"},
    {symbol:"Cgamma",unit:"GeV^-1",quantity:"LEFT_electron_photon_dipole_source",dimensionSignature:"energy^-1"},
    {symbol:"H_F",unit:"1",quantity:"relative_factorizing_closed_fermion_input",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-electron-mass-source-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-electron-mass-source-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_electron_mass_source_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_electron_mass_source_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1908.05295"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1711.05270"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_electron_mass_source_v1.py",
    "docs/research/electron-neutron-beta-electron-mass-source-result-2026-10-24.md"];
}

const canonicalFirstMeMixing = make("electron.matching.canonical_first_me_independent_source_mixing",
  "Independent canonical first-me W/B current-source mixing",
  "Full-action field, pole-mass and charged-current projection with a pinned full Warsaw RGE gives a bounded independent U row without deriving it from hard matching closure.",
  "diagnostic","model",[
    {id:"canonical_first_me_U_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"U_W=U_B=0,\\quad \\beta_{G,M}=(\\beta_D,U-\\beta_D),\\quad U=\\beta_G+\\beta_M",
      computableExpression:null,inputSymbols:["full_Warsaw_dipole_source_response","canonical_field_current_map","fixed_common_pole_mass_Yukawa_map"],
      outputSymbols:["canonical_independent_first_me_U_W_B"]},
  ],[
    "Same positive Warsaw GF-MW-alphabar/FJ action, real diagonal electron CeW/CeB, first homogeneous light degree, massless external u,d and neutrinos, one loop only.",
    "AJMT1312.2014v5 section2.3 dipole plus H.C./EOM cancellation and pinned full wilson2.5.2 RGE are independent of hard boxes. Three diagnostic coupling probes and recursive current-row dependency checks retain nonzero bosonic, eH and tensor sources.",
    "Canonical gauge kinetic rescaling preserves g2/MW2; fixed pole mass cancels the charged Goldstone Yukawa shift. Redundant two-point kinetic and charged-current field maps cancel once. The independent U=0 is not global ADM0 or a second -betaD Gordon coefficient.",
    "Finite actual NP muon GF and superallowed Vud responses, common mass-input and archive Wilson-source conversion remain unknown. No physical input or observable is promoted.",
  ]);
const canonicalFirstMeHard = make("electron.matching.canonical_first_me_finite_W_B_hard_source",
  "Bounded canonical first-me finite W/B hard-source completion",
  "Calculated open gauge/contact, one-Ye Higgs/Goldstone, induced EW fields and full boxes close the formerly missing finite mass source at fixed canonical inputs.",
  "diagnostic","model",[
    {id:"canonical_first_me_hard_matrix_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\binom{C_D}{C_M}=N_D[\\begin{pmatrix}1+H_W&H_B\\\\H_{MW}&H_{MB}\\end{pmatrix}+\\begin{pmatrix}H_F&0\\\\0&0\\end{pmatrix}]\\binom{C_{eW}}{C_{eB}},\\quad M=m_eV_{LL}",
      computableExpression:null,inputSymbols:["canonical_independent_first_me_U_W_B","first_me_LEFT_source_subtraction","action_routed_open_gauge_Yukawa_field_boxes","frozen_complete_D_HF_rows"],
      outputSymbols:["bounded_canonical_first_me_D_M_W_B_source_matrix"]},
  ],[
    "At the frozen reference inputs HM_W=-0.004846112866507415 and HM_B=-0.0011890078973515362. These are dimensionless fixed-source coefficients, not measured-input or neutron corrections.",
    "Full derivative18 plus mass135 ranks retain d dependence through Laurent expansion before P4/EOM. The old zero-epsilon D7 EV and eighteen-dimensional coefficient/source inverse-transpose maps are unchanged. Complete D already contains its fixed Gordon descendant.",
    "Action-routed ordinary left/right vertices, neutral Pauli proper/triple diagrams, non-Abelian contacts, internal-me left-coupling boxes, physical Higgs/Goldstones and induced degree2 two-point/LSZ sources are calculated. No finite counterterm or weight is fitted to closure.",
    "UV/IR/LEFT and common linear-Rxi gauges .5,1,2 plus heldout1.7 close. Independent parameter quadrature, scale from U and six massive spinor states agree. Omitting Goldstones, Higgs or induced fields fails the corresponding controls.",
    "Frozen H_W/H_B are reproduced by explicitly summed raw diagrams and pure-D input/current rows; H_F is separate and additive. One-loop products with HM or finite running are excluded. The old failed box packet remains an immutable evidence snapshot.",
    "Actual muon GF/Vud extraction, finite mass/archive conversion, physical W/B/2GeV transport, neutral/nuclear/solar/detector rates and full offshell BRST remain open. No refit, physical bound, proof or certificate promotion follows.",
  ]);
for(const badge of [canonicalFirstMeMixing,canonicalFirstMeHard]){
  badge.units=[{symbol:"CeW_CeB",unit:"GeV^-2",quantity:"canonical_Warsaw_electron_dipole_source",dimensionSignature:"energy^-2"},
    {symbol:"ND",unit:"GeV^-1",quantity:"signed_charged_tree_source_normalization",dimensionSignature:"energy^-1"},
    {symbol:"CD_CM",unit:"GeV^-3",quantity:"D7_complete_derivative_and_mass_source",dimensionSignature:"energy^-3"},
    {symbol:"HMW_HMB",unit:"1",quantity:"canonical_first_me_relative_source_matching",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-electron-mass-hard-completion-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-electron-mass-hard-completion-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_electron_mass_hard_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_electron_mass_hard_rge_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_electron_mass_hard_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1312.2014v5"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_electron_mass_hard_v1.py",
    "docs/research/electron-neutron-beta-electron-mass-hard-completion-result-2026-10-24.md"];
}

const lightQuarkSpurionTarget = make("electron.matching.light_quark_spurion_Q5_source_target",
  "Full first-light Q5 target and independent light-quark spurion sources",
  "A five-direction partonic source target retains symbolic MSbar quark masses, the complete D descendant and independently generated light lequ tensor mixing.",
  "diagnostic","model",[
    {id:"light_quark_Q5_source_lift_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"Q_5=(T_p,m_eV_{LL},m_uS_{LL},m_uT_{LL},m_dS_{RL}),\\quad D\\mapsto(1,0,0,-1/4,0)",
      computableExpression:null,inputSymbols:["frozen_charged_D7_EOM_quotient","symbolic_MSbar_light_quark_masses","full_action_chiral_source_words"],
      outputSymbols:["independent_first_light_Q5_and_D_source_coordinates"]},
    {id:"light_quark_dipole_tensor_RGE_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"16\\pi^2\\beta_{lequ3}=(-3g C_{eW}/2+5g' C_{eB}/6)V_{ud}y_u,\\quad U_{uT}=(3g^2/8,-5gg'/24)",
      computableExpression:null,inputSymbols:["full_Warsaw_linear_electron_dipole_response","down_basis_Yu_Vdagger_coordinates"],
      outputSymbols:["independent_light_quark_tensor_source_beta"]},
  ],[
    "mu and md are symbolic renormalized MSbar partonic mass spurions, not nucleon masses, physical external hadron masses or fitted masses. Yu=sqrt2*mu/v, Yd=sqrt2*md/v; no division by a vanishing spurion extracts a coefficient.",
    "The independent D/mass source target has rank5 on24 synthetic massive partonic spin states. The fixed -CD/4 quark tensor descendant inside complete D is not an independent matching contribution.",
    "Raw27 retains derivative18, me135, mu024 with qL_lL and md024 with qR_lL before Laurent/P4/EOM. Old zero-epsilon D7 mass/derivative EV and coefficient/source inverse-transpose maps remain fixed.",
    "AJMT appendixC.8 and pinned full wilson2.5.2 RGE generate nonzero light lequ3. Three unitary flavor probes retain CKM conjugation and nonzero tensor source. lequ1/ledq zero applies only to this linear source response; it is not a claim of full scalar matching zero.",
    "Target/raw/flavor/mass coordinates and independent RGE were sealed before new hard evaluation. Actual input and finite mass/archive/hadronic conversions remain unknown.",
  ]);
const lightQuarkUpTensor = make("electron.matching.canonical_up_tensor_oneYq_hard_class",
  "Gauge-closed canonical one-Yu up-tensor hard source component",
  "Actual internal-quark-mass boxes and source-Higgs/Goldstone triangles supply a nonzero independent up-tensor source with closed gauge, UV/IR and scale checks; scalar completion remains open.",
  "diagnostic","model",[
    {id:"canonical_up_tensor_source_component_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"C_{uT}^{ind}/N_D=H_{uT,W}C_{eW}+H_{uT,B}C_{eB},\\quad C_{Q5,uT}=-C_D/4+C_{uT}^{ind}",
      computableExpression:null,inputSymbols:["independent_first_light_Q5_and_D_source_coordinates","independent_light_quark_tensor_source_beta","one_Yq_box_and_source_H_Laurent_tensors","LEFT_local_and_bilocal_mass_sources"],
      outputSymbols:["bounded_canonical_up_tensor_source_component"]},
  ],[
    "At the frozen fixed-source reference H_uT,W=-0.000498762690607601 and H_uT,B=-0.0000762685964900530, dimensionless including g2/(16pi2). These are a bounded canonical source component, not a complete measured-input tensor coefficient or physical rate.",
    "Internal-quark mass flips the ordinary neutral quark coupling to gR; mu and md raw sectors remain separate. Source-H neutral phi/V and charged h/chi/W graph weights follow SU2, Yukawa vertices and momentum signs, without closure fitting.",
    "UV/IR/LEFT plus independent SMEFT U cancel. Common linear-Rxi .5,1,2 and heldout1.7 agree; the nonzero-U scale target, independent parameter quadrature, dense Clifford angular checks and24-state raw27 EOM replay pass. Omitting source-H fails finite gauge and UV controls.",
    "Full independent muSLL/mdSRL remain unknown: charged-Goldstone lepton source and fixed-pole mass/Yukawa/field/input completion are uncalculated. Partial scalar numbers are retained as diagnostic rows only. A scalar Goldstone exchange has no tensor projection at this light order.",
    "Old D/me source coefficients and H_F are preserved; the factorizing H_F has zero independent quark tensor increment, while its -H_F/4 descendant is already inside complete D. No descendant is added twice.",
    "Finite common mass/archive conversion, actual GF/Vud responses, full first-light Q5 matching, physical W/B/2GeV transport and hadronic/neutral/nuclear/solar/detector observables remain open; no refit, proof or certificate promotion.",
  ]);
for(const badge of [lightQuarkSpurionTarget,lightQuarkUpTensor]){
  badge.units=[{symbol:"mu_md",unit:"GeV",quantity:"symbolic_MSbar_partonic_quark_mass_spurion",dimensionSignature:"energy"},
    {symbol:"CeW_CeB",unit:"GeV^-2",quantity:"canonical_Warsaw_electron_dipole_source",dimensionSignature:"energy^-2"},
    {symbol:"C_D_mass",unit:"GeV^-3",quantity:"charged_D7_independent_source_coefficient",dimensionSignature:"energy^-3"},
    {symbol:"H_uT",unit:"1",quantity:"canonical_up_tensor_relative_source_component",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-light-quark-spurion-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-light-quark-spurion-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_light_quark_spurion_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_light_quark_spurion_rge_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_light_quark_spurion_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1312.2014v5"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_light_quark_spurion_v1.py",
    "docs/research/electron-neutron-beta-light-quark-spurion-result-2026-10-24.md"];
}

const lightQuarkScalarCompletion = make("electron.matching.charged_Goldstone_mass_source_scalar_Q5_completion",
  "Charged-Goldstone mass-source condition closes canonical first-light Q5 scalars",
  "Independent charged-Goldstone vertex and inverse-propagator diagrams close the canonical scalar source condition while physical input and hadronic gates stay open.",
  "diagnostic","model",[
    {id:"charged_phi_mass_direction_source_identity_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"Y_\\phi^{loop}=-\\sqrt2\\Sigma_S(0)/v,\\quad Y_\\phi^{ren}|_{m_e\\ fixed}=0",
      computableExpression:null,inputSymbols:["independent_phi_vertex_and_inverse_propagator_sources","full_RGE_eH_MS_counterterm","fixed_canonical_pole_mass_condition","frozen_Q5_raw27_scalar_ledger"],
      outputSymbols:["full_canonical_first_light_Q5_source_component"]},
  ],[
    "External-phi bubbles and vev-dipole gauge triangles are calculated independently of SigmaS; no source or finite CT is chosen from a desired scalar or gauge cancellation.",
    "Unsuppressed mass and degree2 sources survive. The eH MS CT follows the independent full RGE and finite Yukawa alignment follows the pole mass. The physical-Higgs remainder is not globally zero.",
    "The fixed-pole charged-Goldstone source vanishes, admitting the previously calculated nonzero muSLL/mdSRL rows. Direct lequ1/ledq beta0 did not imply finite scalar0.",
    "Scalar source rows including g2loop: muS(W,B)=(-0.000700176192176241,+0.000755544510960468), mdS(W,B)=(-0.0000684414081901423,-0.000287356346088487). Old D/me/tensor and separate H_F remain fixed, with no duplicate D descendant.",
    "UV/IR/full-RGE scale, four common Rxi values, independent integrals, dense gamma chains and24 massive raw27 states pass. Historical scalar failures remain unchanged.",
    "First light degree, one loop, symbolic MSbar quark masses and old D7 EV only; not a full offshell Slavnov identity. Actual GF/Vud, physical mass/archive/hadronic and observable matching remain unknown. No refit, physical rate, proof or certificate promotion.",
  ]);
lightQuarkScalarCompletion.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-light-quark-scalar-completion-result-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_light_quark_scalar_vertex_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_light_quark_scalar_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_light_quark_scalar_receipt_v1.json"}];
lightQuarkScalarCompletion.units=[{symbol:"SigmaS",unit:"GeV",quantity:"dipole_chirality_flip_source",dimensionSignature:"energy"},
  {symbol:"Yphi",unit:"1",quantity:"charged_Goldstone_source",dimensionSignature:"1"},
  {symbol:"C_Q5",unit:"GeV^-3",quantity:"first_light_D7_source_coefficient",dimensionSignature:"energy^-3"}];
lightQuarkScalarCompletion.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_light_quark_scalar_v1.py"];

const q5MassDictionary = make("electron.matching.Q5_pole_MS_mass_source_dictionary",
  "Same-amplitude Q5 electron pole/MS mass and source dictionary",
  "Finite mass, operator, coefficient and EOM maps connect the fixed-pole EW source to running-MS LEFT coordinates without substituting a mass number into old identities.",
  "diagnostic","model",[
    {id:"Q5_finite_mass_EOM_dictionary_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\rho_e=1+a_e(4+3L_e),\\quad O_{pole}=S O_{MS},\\quad C_{MS}=S^T C_{pole},\\quad Q_{same}=S_5 Q S_{10}^{-1}",
      computableExpression:null,inputSymbols:["fixed_pole_EW_electron_source_coordinate","old_LEFT_MS_mass_source_and_EOM","calculated_QED_mass_selfenergy"],
      outputSymbols:["finite_Q5_mass_source_dictionary"]},
  ],[
    "The one-loop on-shell QED parameter integral gives UV3 and finite4+3Le, with longitudinal on-shell mass projection0. Quark masses remain symbolic MSbar; no nucleon or quark pole substitution is made.",
    "Same external pole states verify finite operator/coefficient/EOM intertwiners and extended18 inverse-transpose pairing. The old MS quotient and zero-epsilon D7 scheme remain unchanged. Naive mass swapping without the EOM bridge fails.",
    "The admitted EW source has treeM0, so its SM electron mass bridge multiplies an already-loop-generated coefficient and is two loops. Generic independent tree M boundaries still require the finite dictionary.",
    "NP mass/field sources retain p2, me*pslash and me2. A mass/field shift on a leading SM amplitude is linear in kappa and kept as a separate input response; on an already linear insertion it is kappa². The canonical electron field source is not added twice.",
    "Actual process-dependent SM input contraction and common physical archive/hadronic conversions remain unknown; no physical fit or universal finite SM LSZ scheme change is inferred.",
  ]);
const q5AffineFlow = make("electron.matching.conditional_affine_LEFT_Q5_one_loop_flow",
  "Conditional full five-direction affine LEFT flow at fixed one loop",
  "The exact QED/QCD quotient and independently calculated all-five photon-dipole/Fermi source define a conditional low-scale map with explicit tree and one-loop boundary orders.",
  "diagnostic","model",[
    {id:"affine_Q5_fixed_order_flow_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"C_L=C_H^{tree}+\\Delta C_H^{1loop}-2L[a_eR_e C_H^{tree}+a_sR_s C_H^{tree}+P_\\gamma K/(16\\pi^2)],\\quad K=(-4/3,8/3,-10/3,7/6,4/3)^T",
      computableExpression:null,inputSymbols:["finite_Q5_mass_source_dictionary","canonical_first_light_Q5_boundary","homogeneous_QED_QCD_quotient","ordered27_product_sources_and_induced_field","explicit_tree_photon_Fermi_source"],
      outputSymbols:["conditional_EW_to_LOW_Q5_affine_source_map"]},
  ],[
    "Actual separate me135, mu024 and opposite-chirality md024 chains plus derivative18 give all5 product directions; canonical induced electron kinetic/field UV-3 is counted once. Omitting it gives17/3 instead of8/3 in M.",
    "Running quark masses are already in the old homogeneous source matrix. Complete D includes its fixed quark tensor descendant and remains QCD protected; adding mass running again breaks that check.",
    "Only tree boundaries enter one-loop logarithms. Hard/generated one-loop coefficients and source/coupling running are not fed into another loop. Noncommuting QED/QCD exponentiation is not used.",
    "All10 W/B matching-scale residuals close using independently replayed full dipole running, separate H_F and nonzero generated up-tensor U. Resetting generated lequ3 to zero at every matching scale fails covariance.",
    "Generated SMEFT finite boundaries, actual GF/Vud input contraction, physical mass/archive, threshold/flavor/coupling and hadronic directions remain typed unknown. This is a conditional map, not an authenticated numerical1TeV or physical2GeV coefficient vector, rate, bound or certificate.",
  ]);
for(const badge of [q5MassDictionary,q5AffineFlow]){
  badge.units=[{symbol:"C_Q5_Pgamma",unit:"GeV^-3",quantity:"D7_local_or_photon_Fermi_product_source",dimensionSignature:"energy^-3"},
    {symbol:"me_mu_md",unit:"GeV",quantity:"specified_mass_source_coordinate",dimensionSignature:"energy"},
    {symbol:"ae_as_L",unit:"1",quantity:"fixed_order_coupling_or_scale_log",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-q5-affine-transport-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-q5-affine-transport-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_q5_affine_mass_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_q5_affine_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_q5_affine_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/hep-ph/9912391v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_q5_affine_v1.py","scripts/research/electron_neutron_beta_q5_affine_mass_v1.py"];
}

const newTeVSourceBoundary = make("electron.matching.NEW_1TeV_controlled_SMEFT_source_boundary",
  "New controlled 1TeV source boundary and exhaustive generated-SMEFT projection",
  "Independent new CeW/CeB axes with other BSM sources zero only at1TeV define a complete linear source census and canonical charged tree projection without reusing the archived inference.",
  "diagnostic","model",[
    {id:"NEW_1TeV_generated_Q5_boundary_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta C_Q^{gen}/N_D=\\frac{L_H}{16\\pi^2}[d(\\beta_{WW},\\beta_{WB})+e_{uT}(3g^2/8,-5gg'/24)]\\binom{C_{eW}^{NEW}}{C_{eB}^{NEW}}",
      computableExpression:null,inputSymbols:["NEW_real_MS_Warsaw_CeW_CeB_at_1TeV","full_72_row_SMEFT_source_response","canonical_generated_field_mass_input_conditions"],
      outputSymbols:["NEW_generated_boundary_Q5_source_matrix"]},
  ],[
    "CeW_NEW and CeB_NEW are independent real canonical source coordinates with all other BSM coefficients zero at1000GeV only. No numerical strengths or old ae-inferred kappas are assigned or reused; this is not an archive conversion.",
    "Exhaustive recursive census covers72 full beta rows. Ten depend on eW/eB; seven have nonzero controlled response and three CPodd bosonic rows vanish only for the real diagonal source. Signed full-flavor probes classify every row and test complex CKM/H.C. conjugation.",
    "Nonzero phiW/phiB/phiWB and unsuppressed eH are retained before the charged canonical kinetic/current and fixed-pole mass/Yukawa cancellations. The physical-Higgs and neutral remainders are not globally zero; canonical tree cancellation is not actual GF/Vud extraction.",
    "Light lequ3 contributes through Vij*yu and a formal MS-mass monomial, with no numerical mass division. Other external flavors require another loop; independent non-mass-aligned D6 sources keep native coefficients as unknown remainders.",
    "Light-Yukawa-squared dipole corrections multiply first-light D and are degree3; the full source polynomials remain recorded. Renormalized generated logs are added once and never copied from the hard UV counterterm or reset at each EW scale.",
  ]);
const newTeVLowSourceChain = make("electron.matching.NEW_1TeV_fixed_order_canonical_low_source_chain",
  "New fixed-order 1TeV to diagnostic canonical low-source chain",
  "The generated boundary, canonical hard Q5, finite mass dictionary and full affine LEFT source combine once into a matching-scale-covariant new source response.",
  "diagnostic","model",[
    {id:"NEW_1TeV_fixed_order_low_chain_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"M_{LOW}^{NEW}=M_{tree}+H_Q(\\mu_H)+L_H U_Q/(16\\pi^2)-2L_L[a_eR_eM_{tree}+a_sR_sM_{tree}+g^2Kr/(16\\pi^2)]",
      computableExpression:null,inputSymbols:["NEW_generated_boundary_Q5_source_matrix","canonical_full_Q5_hard_component","finite_Q5_mass_source_dictionary","full_affine_LEFT_Q5_source_flow"],
      outputSymbols:["NEW_controlled_1TeV_canonical_low_source_response"]},
  ],[
    "All10 W/B matching-scale entries agree at70,91.1876,130 and heldout113.7GeV with a fixed diagnostic LOW=10GeV. This is a new response kernel with explicit fixed reference couplings, not an authenticated physical2GeV prediction.",
    "NEW high B0 means CeB_NEW(1TeV)=0 only. Induced eB at EW remains nonzero and is exported; feeding it into loop charged-B matching or another product-source loop is two loops and excluded. The photon Born-plus-running projection has unknown finite one-loop matching.",
    "Only tree boundaries enter one-loop LEFT logs. The controlled tree is complete D and Rs*D=0; QCD on an already-generated tensor is two loops. Generic homogeneous QCD is not zero, and no hard-times-running, duplicate mixing log or noncommuting exponentiation is retained.",
    "The finite electron mass bridge annihilates this tree D source, while its generic boundary dictionary remains available. D's fixed quark tensor descendant and separate H_F are counted once.",
    "True finite Wilson/archive conversion, actual GF/Vud/mass/flavor/threshold and hadronic/nuclear/observable responses remain typed unknown. Old inference, high-scale B0 and unpooled Rb/Cs bytes are preserved; no old kappa refit, physical absolute prediction, proof or certificate follows.",
  ]);
for(const badge of [newTeVSourceBoundary,newTeVLowSourceChain]){
  badge.units=[{symbol:"CeW_CeB_NEW",unit:"GeV^-2",quantity:"NEW_controlled_high_scale_Warsaw_source",dimensionSignature:"energy^-2"},
    {symbol:"C_Q5",unit:"GeV^-3",quantity:"canonical_first_light_Q5_source_coefficient",dimensionSignature:"energy^-3"},
    {symbol:"mu_NEW",unit:"GeV",quantity:"declared_source_or_diagnostic_matching_scale",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-new-1tev-source-chain-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-new-1tev-source-chain-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_new_1tev_response_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_new_1tev_projection_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_new_1tev_chain_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_new_1tev_receipt_v1.json"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_new_1tev_chain_v1.py","scripts/research/electron_neutron_beta_new_1tev_response_v1.py"];
}

const sameSchemeOneNucleon = make("electron.neutron_beta.same_scheme_five_source_one_nucleon_interface",
  "Same-scheme five-source one-nucleon response functional",
  "Complete-D and four mass sources project onto a symbolic one-nucleon current with finite-electron-mass spin-resolved phase space and changing normalization denominators.",
  "diagnostic","model",[
    {id:"five_source_one_nucleon_amplitude_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\mathcal M/N=J\\cdot L+\\rho_DJ\\cdot d+\\rho_Mm_eJ\\cdot L+\\rho_{uS}m_u(g_S-g_P\\gamma_5)L_S+2\\rho_{uT}m_uT\\cdot L_T+\\rho_{dS}m_d(g_S+g_P\\gamma_5)L_S",
      computableExpression:null,inputSymbols:["rho_five_source_MeVminus1","same_scheme_current_contact_FF","same_scheme_MS_quark_masses","external_pole_me"],
      outputSymbols:["conditional_one_nucleon_amplitude","constant_FF_phase_space_polynomial"]},
    {id:"five_source_normalized_response_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\partial_i A=(D_i-A_0\\beta S_i)/(\\beta S_0),\\quad\\partial_i s=(S_i-s_0\\Gamma_i)/\\Gamma_0",
      computableExpression:null,inputSymbols:["constant_FF_phase_space_polynomial","conditional_one_nucleon_amplitude"],
      outputSymbols:["conditional_dGamma_Gamma_A_shape_response"]},
  ],[
    "All six vector/axial and four tensor form factors are independent symbolic functions of q2. gS, gP, gTj and MS quark masses must share the source MSbar scale. Missing conversion rejects a 2GeV form-factor scenario for the diagnostic10GeV source.",
    "q=pn-pp and epsilon^0123=+1 fix sigma*gamma5=+i*epsilon*sigma/2. The full quark tensor is dualized; applying a nucleon PL projector to recoil form factors fails a negative control. Scalar PL/PR factors and the relative tensor factor2 follow from CSM=-2*N.",
    "Complete D uses J times the leptonic dipole. Its fixed quark tensor descendant is counted once; no separate quark-derivative matrix element is invented. Longitudinal f3/g3 vanish from D by transversality.",
    "Constant-FF polynomial rows retain every form factor symbol; q2-dependent caller functions are evaluated inside phase space. Synthetic coefficient controls are not caller-supplied hadronic scenarios or measured inputs.",
    "The changing rate and total-rate denominators are included. meVLL is an exact common normalization at this order, so its A and normalized-shape derivatives vanish. Finite-me spinor/trace, rotations and massless interference controls are independent checks.",
    "Physical form factors/covariance, electromagnetic Ward remainders, SM radiative epsilon_AV, alpha-times-source matching and actual input responses remain unknown. Physical rates, limits, fits and pp/pep two-body identification are not admitted.",
  ]);
const conditionalNEWOneBody = make("electron.neutron_beta.conditional_NEW_source_one_body_response",
  "Conditional NEW source composition and joint GF/Vud response",
  "Explicit source units and independent-D coordinates compose the NEW diagnostic chain with symbolic one-body responses while calibration rows remain unknown.",
  "diagnostic","model",[
    {id:"NEW_source_one_body_response_composition_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\rho_i=10^{-9}N_DM_{ia}^{ind}C_a^{NEW}/C_{SM}^{MeV},\\quad\\partial_a O=\\sum_i\\partial_iO\\,\\partial_a\\rho_i",
      computableExpression:null,inputSymbols:["NEW_controlled_1TeV_canonical_low_source_response","conditional_dGamma_Gamma_A_shape_response"],
      outputSymbols:["conditional_NEW_one_body_response"]},
  ],[
    "C7 in GeV^-3 converts by1e-9 before division by CSM in MeV^-2, producing rho in MeV^-1. Only the independent-D matrix is used; the Q5 tensor descendant is not added again.",
    "External me is pole; quark masses are MS. Generic M uses C_M_pole=C_M_MS/(mePole/meMS). NEW M first appears at one loop, so the SM finite mass factor changes it only at two loops; the frozen tree-D mass bridge is zero.",
    "The full joint GF/Vud Jacobian retains actual muon and calibration rows as unknown. Conditioning both inputs gives2*(dN-dC)+(R_N-R_C)*rho; common GF/Vud columns cancel from normalized shape and A. No unknown calibration row is filled with zero.",
    "Composition remains symbolic or synthetic at diagnostic10GeV. No physical threshold authentication, source/archive conversion, hadronic covariance, physical rate or old ae-kappa inference is supplied.",
  ]);
for(const badge of [sameSchemeOneNucleon,conditionalNEWOneBody]){
  badge.units=[{symbol:"rho_five_source_MeVminus1",unit:"MeV^-1",quantity:"relative_dimension7_source",dimensionSignature:"energy^-1"},
    {symbol:"same_scheme_current_contact_FF",unit:"1",quantity:"caller_one_nucleon_form_factors",dimensionSignature:"1"},
    {symbol:"same_scheme_MS_quark_masses",unit:"MeV",quantity:"MS_quark_masses_at_source_scale",dimensionSignature:"energy"},
    {symbol:"dGamma_dEe",unit:"s^-1 MeV^-1",quantity:"conditional_electron_rate_density",dimensionSignature:"T^-1 energy^-1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-one-nucleon-interface-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-one-nucleon-interface-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_one_nucleon_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_one_nucleon_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/html/2401.07902v1"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_one_nucleon_v1.py"];
}

const pureQCDCurrentDictionary = make("electron.neutron_beta.pure_QCD_current_mass_source_dictionary",
  "Pure-QCD nonsinglet current, mass and source-scale dictionary",
  "A one-loop coefficient-current pairing proof and separately labeled leading-log execution convert the full one-nucleon basis without double-counting mass running or D's fixed tensor descendant.",
  "diagnostic","model",[
    {id:"nonsinglet_QCD_current_mass_pairing_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"m'=e^{-8I}m,\\quad(S',P')=e^{8I}(S,P),\\quad T_j'=e^{-8I/3}T_j,\\quad C_{mT}'=e^{32I/3}C_{mT}",
      computableExpression:null,inputSymbols:["QCD_integral_I","same_scheme_current_contact_FF","same_scheme_MS_quark_masses","rho_five_source_MeVminus1"],
      outputSymbols:["pure_QCD_current_mass_source_scale_map"]},
    {id:"QCD_Q5_independentD_intertwiner_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"C_Q'=L U_C L^{-1}C_Q,\\quad O_Q'=L^{-T}U_O L^T O_Q,\\quad L_{30}=-1/4,\\quad C'^TO'=C^TO",
      computableExpression:null,inputSymbols:["pure_QCD_current_mass_source_scale_map","canonical_Q5_source_coordinate_lift"],
      outputSymbols:["protected_completeD_Q5_scale_pairing"]},
  ],[
    "a_s=alpha_s/(4pi), derivative d/dln(mu), AC gamma5 with restored nonsinglet Ward identities. VA and completeD are QCD invariant; gP is a pseudoscalar density, not the scale-invariant induced axial g3 form factor.",
    "All four full-tensor form factors and the full pseudotensor dual share Z_T. Scalar/pseudoscalar mass products are invariant. Mass-normalized tensor coefficients run with gamma_m+gamma_T=32/3; adding mass running again fails the amplitude test.",
    "Q5 Tp=D+muT/4 has a scale-dependent tensor component. The source and operator maps include this off-diagonal mixing; retaining a diagonal tensor map alone destroys completeD protection. No new quark-derivative matrix element is assigned.",
    "The fixed-order dictionary reproduces the frozen Q5 Rs exactly. A separate QCD-LL map runs the primary RQCD Nf3 inputs at2GeV through charm/bottom to Nf5 at10GeV using the declared historical ALPHA coupling reference. It is not a new arbitrary observable benchmark.",
    "S/P/T current and light-mass heavy-flavor threshold corrections start at alpha_s squared; Ward-normalized nonsinglet VA/completeD thresholds are unity at leading power. Gamma5 restoration is necessary for raw HV axial/pseudoscalar currents. Higher heavy-sea/state power corrections remain unknown.",
    "LL improvement does not overwrite the NEW fixed-one-loop source packet: QCD acting on already-generated EW one-loop contact sources is mixed two-loop order. Finite QED/evanescent, isospin, inner-radiative and physical input/source matching remain unresolved.",
  ]);
const independentChargeInventory = make("electron.neutron_beta.independent_lattice_charge_convention_inventory",
  "Independent lattice charge conventions and unresolved full-current inputs",
  "Authenticated leading charges are converted only through the executed QCD map, while absent form factors, covariance and physical matching remain explicit missing dependencies.",
  "diagnostic","diagnostic_gate",[
    {id:"primary_charge_partial_scale_conversion_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"g_S^{(5)}(10)=U_S g_S^{(3)}(2),\\quad g_{T0}^{(5)}(10)=U_T g_{T0}^{(3)}(2)",
      computableExpression:null,inputSymbols:["pure_QCD_current_mass_source_scale_map","authenticated_RQCD_Nf3_q0_charges"],
      outputSymbols:["partial_converted_primary_charge_inventory"]},
  ],[
    "RQCD scalar/tensor currents are explicitly MSbar Nf3 at2GeV and q2=0. The Euclidean-to-Minkowski tensor conversion preserves the real charge; charged isovector translation adds no factor2. The primary's marginal asymmetric errors are not a joint covariance.",
    "CalLat's independent positive axial reference has Nf2+1+1 sea content and a Ward-normalized axial/vector ratio. PNDME shares seven MILC ensembles with CalLat; its Nf4 sea content does not authenticate every perturbative running-code choice. These studies are not mixed into a complete scenario.",
    "The RQCD source's Ward-derived q2=0 pseudoscalar estimate uses an external Nf4 quark mass. It is not an independent gP(q2), not g3, and not a replacement for finite timelike form factors and their covariance.",
    "gP(q2), gT1..3(q2), six VA functions/slopes, MS quark masses and all necessary covariance remain missing. Missing directions stay null; no zero-fill or finite-q2 constant approximation is admitted by the partial inventory.",
    "The known leading-charge map is conditional on QCD-LL running inputs and neglects unassigned higher-order/threshold-power effects. It authorizes no physical prediction, old inferred kappa, real new source strength, joint probability distribution or neutron/solar fit.",
  ]);
for(const badge of [pureQCDCurrentDictionary,independentChargeInventory]){
  badge.units=[{symbol:"QCD_integral_I",unit:"1",quantity:"integrated_alpha_s_over_4pi_dlnmu",dimensionSignature:"1"},
    {symbol:"same_scheme_current_contact_FF",unit:"1",quantity:"nonsinglet_one_nucleon_form_factors",dimensionSignature:"1"},
    {symbol:"same_scheme_MS_quark_masses",unit:"MeV",quantity:"MS_quark_masses_at_declared_scale_and_flavor",dimensionSignature:"energy"},
    {symbol:"rho_five_source_MeVminus1",unit:"MeV^-1",quantity:"relative_dimension7_source",dimensionSignature:"energy^-1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-qcd-current-dictionary-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-qcd-current-dictionary-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_qcd_dictionary_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_qcd_dictionary_inputs_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_qcd_dictionary_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/hep-ph/9810358v1"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/1706.03821v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_qcd_dictionary_v1.py","scripts/research/electron_neutron_beta_qcd_dictionary_inputs_v1.py"];
}

const wardConstrainedInput = make("electron.neutron_beta.Ward_constrained_finite_q2_input_interface",
  "Ward-constrained scalar and pseudoscalar one-body inputs",
  "Literal flavor-changing current divergences constrain scalar/pseudoscalar source columns with explicit mass, normalization and remainder contracts while singular reductions retain original density coordinates.",
  "diagnostic","model",[
    {id:"flavor_changing_Ward_density_constraints_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"(m_d-m_u)g_S=\\Delta_N^{QCD}f_1+t f_3/M_{ref}-R_V,\\quad(m_u+m_d)g_P=M_{QCD}g_1-t g_3/M_{ref}+R_A",
      computableExpression:null,inputSymbols:["pureQCD_quark_nucleon_masses","same_scheme_VA_FF","Ward_remainder_operators"],
      outputSymbols:["Ward_constrained_S_P_source_amplitude"]},
  ],[
    "q=pn-pp, P=ubar gamma5 d without i. The photon-covariant charged-current identities are derived before projecting photonless remainders. Ordinary divergences include -e(Qu-Qd) A_EM.J; renormalized contact/LSZ/IR completion remains missing.",
    "Given VA currents, pure-QCD masses and remainders, gS/gP are constrained. A Ward-derived gP is not an independent datum. Strong-isospin insertions translate an isosymmetric reference; the full nondegenerate pure-QCD Ward identity itself has no strong-IB violation.",
    "The physical1.293MeV neutron-proton splitting is never a pure-QCD scalar-charge input. Current Mref normalization is separate from QCD/external mass sums; physical-mass embedding requires an explicit remainder contract.",
    "When a mass difference or sum is degenerate or ill-conditioned, retain original densities or native mass products. Missing inputs are not zero-filled, and an inconsistent degenerate Ward constraint is rejected.",
    "Independent density and literal-divergence spinor/trace/response routes agree with zero and nonzero synthetic remainders. First recoil sees gT1+2*gT2; its orthogonal combination starts second recoil. All four tensor FF remain in the exact interface.",
  ]);
const finiteQ2PartialInput = make("electron.neutron_beta.primary_finite_q2_partial_input_gate",
  "Primary finite-q2 axial partial input and unresolved hadronic directions",
  "Authenticated ETMC fit coefficients and individual covariance blocks provide a same-source axial partial input with explicit analytic continuation and a Ward-derived pseudoscalar relation, without a completed hadronic scenario.",
  "diagnostic","diagnostic_gate",[
    {id:"ETMC_axial_Ward_partial_input_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"g_1(t)=G_A(-t),\\quad g_3^{ref}(t)=-G_P(-t),\\quad\\Sigma m_q g_P=M_{QCD}G_A(-t)+tG_P(-t)/M_{ref}",
      computableExpression:null,inputSymbols:["authenticated_ETMC_fit_coefficients_and_covariance_blocks","pureQCD_mass_and_Ward_contract"],
      outputSymbols:["same_source_constrained_axial_partial_input"]},
  ],[
    "ETMC2309.05774v2 AppendixA supplies Nf2+1+1 continuum isosymmetric fits and separate within-form-factor correlation matrices. They are authenticated; cross-form-factor covariance remains unknown, and no block-diagonal joint likelihood is invented.",
    "Q2_GeV2=-t_MeV2*1e-6 continues the declared z/pion-pole model into the neutron timelike interval without crossing its pion pole or cut. This is an analytic continuation of a spacelike fit, not direct timelike data; the continuation/truncation remainder is unknown.",
    "The source's0.938GeV mass normalizes g3 and its G5 comparison; it is not an authenticated pure-QCD neutron/proton mass determination. The QCD mass sum and physical/IB embedding remain unresolved inputs.",
    "The independently fitted G5 central curve does not satisfy the exact Ward relation identically. Its residual is retained without significance or an invented physical EM remainder; a Ward-derived density is not counted as an extra independent observation.",
    "RQCD1911 Table3 distinguishes unconstrained z4+3 from PCAC-constrained !z4+3. The older2401 secondary table copies the unconstrained rows. Two-flavor QCDSF tensor data do not populate matched Nf4 recoil tensors; an isoscalar sigma-term form factor is not the charged scalar slope.",
    "Scalar slope/f3, remaining VA/recoil functions, all missing tensor functions/slopes, QCD masses, cross-covariances, sea-power and radiative/input/source translations remain unknown. No new source strength, fit, physical rate or limit is admitted.",
  ]);
for(const badge of [wardConstrainedInput,finiteQ2PartialInput]){
  badge.units=[{symbol:"t",unit:"MeV^2",quantity:"timelike_momentum_transfer_squared",dimensionSignature:"energy^2"},
    {symbol:"Ward_remainder_operators",unit:"MeV",quantity:"projected_current_divergence_remainder",dimensionSignature:"energy"},
    {symbol:"same_scheme_VA_FF",unit:"1",quantity:"dimensionless_current_form_factors",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-ward-input-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-ward-input-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ward_input_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_ward_finite_inputs_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_ward_input_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/html/2309.05774v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_ward_input_v1.py","scripts/research/electron_neutron_beta_ward_finite_inputs_v1.py"];
}

const outerRealAmplitudes = make("electron.neutron_beta.action_admitted_outer_real_amplitudes",
  "Action-admitted point-nucleon real-photon source amplitudes",
  "Ordinary electron/proton radiation, the charged complete-D derivative contact and an independent electron-photon-dipole/Fermi product define gauge-tested real amplitudes in a bounded leading static nucleon model.",
  "diagnostic","model",[
    {id:"neutron_outer_real_action_amplitudes_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"M_\\gamma^{SM}/eN=-E\\!\\!\\!/S_eL+P_vL,\\quad M_\\gamma^D/eN=-E\\!\\!\\!/S_ed(Q+k)+P_vd(Q)+d(\\epsilon),\\quad M_\\gamma^{C_\\gamma}/eN=(2/e)B_\\epsilon S_eL",
      computableExpression:null,inputSymbols:["rho_D_Cgamma_independent_MeVminus1","point_allowed_gV_gA","finite_me_static_neutron_kinematics"],
      outputSymbols:["point_neutron_real_photon_amplitudes"]},
  ],[
    "Freeze h0=gV I,hi=-gA sigma and v=(1,0); me remains finite. E0=mn-mp and k_nu=E0-Ee-omega define the leading heavy-nucleon phase space. Recoil, magnetic and structure-dependent currents remain unknown, with a separate endpoint-error contract.",
    "L_D=-N*rho_D*J_mu*(partial_rho+ie A_rho)*(ebar sigma^(rho mu) PL nu) fixes the positive contact from the action and i factors before Ward testing. Electron/proton radiation have opposite signs; the proton term remains even when transverse Coulomb-gauge projection vanishes.",
    "L_gamma=Cgamma*ebar sigma.e F, real Cgamma with no electric charge factored out, gives the outgoing electron dipole/Fermi amplitude with factor+2 relative to N. The source coordinates are independent; no old inferred kappa or source strength is supplied.",
    "Ward, Low through constant soft order, explicit Pauli/Dirac spin sums, physical versus covariant photon sums and all radiation-category interference closures pass. Omitting D contact or charged-proton radiation fails negative controls.",
    "No quark bilocal or neutral radiator numerical kernel is imported. The point one-body action is derived separately; source-dependent inner counterterms, physical form factors and GF/Vud/mass input responses remain unknown.",
  ]);
const outerRealResponse = make("electron.neutron_beta.soft_subtracted_outer_real_response",
  "Bounded soft-subtracted neutron real response",
  "An action-derived photon-energy polynomial supplies the leading soft logarithm and finite real response without cancellation of large numerical terms near zero photon energy.",
  "diagnostic","model",[
    {id:"neutron_outer_real_soft_polynomial_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"F(E,\\omega)=\\omega\\,d\\Gamma_\\gamma/(dE d\\omega)=\\sum_n F_n(E)\\omega^n,\\quad I_{sub}=\\sum_{n\\ge1}F_nW^n/n",
      computableExpression:null,inputSymbols:["point_neutron_real_photon_amplitudes","static_four_body_phase_space"],
      outputSymbols:["soft_log_and_finite_real_source_response"]},
    {id:"neutron_real_leading_soft_log_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"F_0^{SM,D}=B^{SM,D}(E)\\frac{\\alpha}{\\pi}\\left[\\frac1\\beta\\ln\\frac{1+\\beta}{1-\\beta}-2\\right],\\quad F_0^{C_\\gamma}=0",
      computableExpression:null,inputSymbols:["point_neutron_real_photon_amplitudes","point_allowed_Born_response"],
      outputSymbols:["neutron_real_soft_log_coefficient"]},
  ],[
    "The observable is electron-track total energy, fully inclusive over real photon energy/direction and polarization, with no recombination, veto or proton reconstruction. Real energy cut lambda is a regulator, not an implicit virtual scheme.",
    "Scaled amplitudes are polynomial in omega by explicit multiplication of source vertices and propagators, not fitted from outcomes. The finite residual is bounded; exact below/above photon categories retain their residuals and close, independently of their cut.",
    "Cgamma/Fermi real emission is soft finite and has zero real leading soft logarithm. This does not establish a complete virtual or field/mass-input correction. Results retain symbolic gV squared and gA squared coefficients.",
    "Independent neutrino angular and photon-energy quadratures reproduce the polynomial integral; exact finite-mass phase-space conservation/Jacobian tests approach the static limit at inverse nucleon mass. They do not claim a recoil-corrected amplitude.",
    "Publish only bulk electron energies at least0.05MeV from the formal endpoints. Exact physical endpoint differs by O(Q squared/M); formal endpoint limits do not establish uniform physical accuracy there.",
    "Virtual work requires both SM0-D1 and SM1-D0, a same-scheme hadronic inner-counterterm and input prescription. Those remain missing; virtual/real IR closure and a complete alpha-times-source prediction are not claimed. Generated EW-one-loop mass contacts get no extra photon loop at the frozen order.",
  ]);
for(const badge of [outerRealAmplitudes,outerRealResponse]){
  badge.units=[{symbol:"rho_D_Cgamma_independent_MeVminus1",unit:"MeV^-1",quantity:"independent_point_source_coordinates",dimensionSignature:"energy^-1"},
    {symbol:"Ee_omega",unit:"MeV",quantity:"electron_total_or_photon_energy",dimensionSignature:"energy"},
    {symbol:"dGamma_dE",unit:"s^-1 MeV^-1",quantity:"conditional_electron_track_rate_density",dimensionSignature:"T^-1 energy^-1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-outer-real-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-outer-real-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_outer_real_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_outer_real_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/pdf/hep-ph/0403241v1"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_outer_real_v1.py","scripts/research/electron_neutron_beta_outer_real_checks_v1.py"];
}

const pointStaticVirtualScheme = make("electron.neutron_beta.point_static_virtual_local_source_scheme",
  "Point-static virtual source renormalization with symbolic finite matching",
  "The same charged point action determines UV source mixing and on-shell mass/field terms while finite inner constants and physical input matching remain unknown.",
  "diagnostic","model",[
    {id:"neutron_point_static_source_counterterm_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"A_{ren}=A_{loop}^{fin}+a_e\\sum_j k_{D,j}B_j+(eC_\\gamma/16\\pi^2)\\sum_j k_{\\gamma,j}B_j,\\quad d k_j/d\\ln\\mu=-2u_j",
      computableExpression:null,inputSymbols:["point_neutron_real_photon_amplitudes","finite_me_static_neutron_kinematics","symbolic_point_inner_constants"],
      outputSymbols:["point_static_renormalized_virtual_response"]},
  ],[
    "UV uses d=4-2epsilon, MSbar and an open-line AC gamma5 projection with epsilon-times-UV finite terms retained. On-shell EOM/static reduction is not full off-shell EFT renormalization.",
    "Independent finite SM vector/axial constants plus eight degree-one static structures for each D and Cgamma source give18 unknown constants. A recorded unsealed intake correction adds the independent axial E_nu gammai gamma0 direction; its zero UV pole does not fix its finite matching constant.",
    "Electron pole mass/unit residue including both Pauli self-energy endpoint orders, static proton residual mass/unit residue and Thomson charge are fixed once. A canceled pole shift is not a physical mass-input response.",
    "No quark or neutral numerical kernel is imported. Source coordinates remain independent and no additional photon loop is placed on EW-generated one-loop mass contacts. Finite structure/recoil and GF/Vud/input-extraction response remain unknown.",
  ]);
const sameModelVirtualRealJoin = make("electron.neutron_beta.same_model_virtual_real_IR_join",
  "Same-model massive-regulator virtual/real IR join",
  "Explicit virtual amplitudes and a derived massive-soft matching constant close the point-model IR and photon-separator dependence for three interior electron energies.",
  "diagnostic","model",[
    {id:"neutron_point_static_IR_join_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"K_{known}=V_{fin}+F_0\\ln(W/m_e)+B\\alpha C_\\beta/(2\\pi)+I_{sub},\\quad K=K_{known}+J_{local}k+R_{physical}",
      computableExpression:null,inputSymbols:["point_static_renormalized_virtual_response","soft_log_and_finite_real_source_response","symbolic_point_inner_constants"],
      outputSymbols:["point_static_known_IR_closed_component"]},
  ],[
    "Use a Stueckelberg photon mass in virtual loops and the conserved-current massive soft integral. Derive C_beta from the massive phase space; photon mass is not equated with an energy cut in the preserved massless finite real residual.",
    "Both SM0*D1 and SM1*D0 enter; omitting either leaves half of the D infrared logarithm. Cgamma virtual IR finiteness follows from its actual Pauli triangle plus field insertion, independently of its finite real soft behavior.",
    "Independent static scalar integrals, physical Dirac/Pauli spinors, Ward longitudinal numerators, covariant-gauge endpoint cancellation, local running and separator partitions are checked. The numerical domain is Ee=.65,.90,1.18MeV, away from physical endpoints.",
    "Known loop-plus-real components are not a physical total with finite inner constants set to zero.18 finite constants, joint matching covariance, physical form factors/recoil and physical input responses remain unassigned; no complete physical alpha-times-source prediction or certification follows.",
  ]);
for(const badge of [pointStaticVirtualScheme,sameModelVirtualRealJoin]){
  badge.units=[{symbol:"rho_D_Cgamma",unit:"MeV^-1",quantity:"independent_point_source_coordinates",dimensionSignature:"energy^-1"},
    {symbol:"Ee_mu_lambda",unit:"MeV",quantity:"energy_or_loop_scale",dimensionSignature:"energy"},
    {symbol:"k_j",unit:"1",quantity:"unknown_finite_local_matching_constant",dimensionSignature:"1"},
    {symbol:"K_known_SM",unit:"s^-1 MeV^-1",quantity:"known_SM_energy_density_component",dimensionSignature:"T^-1 energy^-1"},
    {symbol:"K_known_D_Cgamma",unit:"s^-1",quantity:"known_source_response_per_MeVminus1",dimensionSignature:"T^-1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-outer-virtual-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-outer-virtual-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_outer_virtual_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_outer_virtual_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/abs/nucl-th/0402100v2"},
    {kind:"literature_ref",id:"https://arxiv.org/abs/2306.03138v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_outer_virtual_v1.py","scripts/research/electron_neutron_beta_outer_virtual_masters_v1.py"];
}

const finiteLocalSpectralQuotient = make("electron.neutron_beta.finite_local_spectral_quotient",
  "Same-neutron-spectrum quotient by finite local matching freedom",
  "Exact continuum trace identities reduce18 unknown finite constants to five spectral directions; preregistered left-null weights retain nonzero known point-model D and Cgamma components without assigning finite constants.",
  "diagnostic","model",[
    {id:"neutron_finite_local_functional_quotient_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"h=K/B_{SM},\\quad {\\cal L}=\\operatorname{span}\\{e_{SM},e_D,E^{-1}e_D,e_\\gamma,E^{-1}e_\\gamma\\},\\quad [h]=P_{{\\cal L}^\\perp}h",
      computableExpression:null,inputSymbols:["point_static_known_IR_closed_component","symbolic_point_inner_constants","fixed_interior_energy_domain_and_mathematical_measure"],
      outputSymbols:["same_spectrum_finite_local_quotient"]},
  ],[
    "An exact independent gamma-trace reduction proves joint functional rank5 and an18-to5 kernel of dimension13. Each eight-structure source spans exactly1 and1/E in the unpolarized Born-reduced spectrum; the SM span is constant. This is not rank inferred from three published energies.",
    "The UV-zero finite axial E_nu gammai gamma0 direction remains present; its spectral degeneracy does not set its finite matching coefficient to zero. Retain gV squared/gA squared, finite me and the same leading static action and perturbative order.",
    "Preregister a=me+.05MeV,b=delta-.05MeV, uniform mathematical L2, GL64 primary with32/128 checks, and Legendre seeds2..5 projected off the local span with analytic Gram moments. Weights use no known or measured residual; the mathematical measure is not covariance or experimental sensitivity.",
    "Both known source quotients are nonzero. Cgamma has an independently derived weak-universal closed shape and80-digit kernel check; D retains separate vector/axial coefficient functions. Finite local basis changes, source counterterm redefinitions and scale running leave the quotient unchanged.",
    "The retained-order Born normalization tangent is annulled; reducing by the same Born prefactor cancels its common normalization. This is not a nonlinear physical input recalibration or a new observable branch.",
    "Arbitrary physical nonlocal structure/recoil/form-factor/input remainders survive the projection and can cancel the known component. Their functions and strengths remain unknown; no physical identifiability, source conversion, covariance, rate fit, certification or full prediction follows.",
  ]);
finiteLocalSpectralQuotient.units=[{symbol:"E_a_b_me",unit:"MeV",quantity:"interior_electron_energy_or_domain_bound",dimensionSignature:"energy"},
  {symbol:"h_SM",unit:"1",quantity:"Born_reduced_known_SM_component",dimensionSignature:"1"},
  {symbol:"h_D_Cgamma",unit:"MeV",quantity:"Born_reduced_source_response_per_MeVminus1",dimensionSignature:"energy"},
  {symbol:"q_n",unit:"1",quantity:"fixed_mathematical_left_null_weight",dimensionSignature:"1"}];
finiteLocalSpectralQuotient.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-local-quotient-intake-2026-10-24.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-local-quotient-result-2026-10-24.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_local_quotient_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_local_quotient_symbolic_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_local_quotient_receipt_v1.json"}];
finiteLocalSpectralQuotient.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_local_quotient_v1.py","scripts/research/electron_neutron_beta_local_quotient_cgamma_v1.py"];

const recoilRemainderOrderAudit = make("electron.neutron_beta.recoil_and_physical_remainder_order_audit",
  "First-recoil and physical-remainder order audit of the same neutron spectrum",
  "Independent current, D-transfer and phase-space expansions expose tree recoil and leading FF/pion structures without assigning physical coefficients or hiding them in static normalization.",
  "diagnostic","model",[
    {id:"neutron_first_recoil_current_phase_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"k=W-|\\boldsymbol p+W\\boldsymbol n|^2/(2M),\\quad R_1=R_{amp}+R_{transfer}+R_{phase},\\quad P=g_3/(m_n+m_p)^2",
      computableExpression:null,inputSymbols:["same_spectrum_finite_local_quotient","same_scheme_one_nucleon_current_parameters","fixed_delta_me_bulk_domain"],
      outputSymbols:["same_spectrum_tree_recoil_FF_family"]},
  ],[
    "M=mp,mn=M+delta at fixed delta/me; both exact covariant current and phase/Jacobian are expanded. Static Born normalization is only a coordinate change. Finite-M current/rate residuals scale as1/M squared with explicit old-current/source conversion controls.",
    "Keep alpha*rho and tree-rho*Q/M separately. Leading FF slopes and P=g3/(mn+mp) squared use separate hadronic/pion scales; a fixed dimensionless g3 starts at1/M squared but pion enhancement must not be dropped. SM-P times D0 survives even though q.d kills the direct D-P current.",
    "The scalar recoil family has rank4; leading FF/P expands it to rank5. Shared-current source-indexed families plus point locals have ranks9 and11 with an exact correlation relation, rather than arbitrary independent coefficients for every row.",
    "Soft photon insertions of recoil/FF/P have higher mixed orders; hard hadronic/pion regions can supply unsuppressed finite local matching constants. This conditional regions statement requires a photon-subtracted gapped hadronic current and a complete leading source basis; physical source/current completeness is not established here.",
    "No naturalness coefficient, finite matching, physical FF slope/pion residue or truncation error bound is assigned. Alpha*recoil and photon loops on EW-generated one-loop contacts remain their actual next orders, not numerical zeros.",
  ]);
const treeInputNonlocalQuotient = make("electron.neutron_beta.tree_input_nonlocal_tangent_quotient",
  "Same-order tree-input nonlocal tangent and conditional enlarged quotient",
  "A possible tree D bias in weak-input calibration multiplies the SM radiative function at the retained photon/source order; this independent unknown direction must be removed before discussing the surviving mathematical source shapes.",
  "diagnostic","model",[
    {id:"neutron_tree_input_nonlocal_tangent_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"h_D^{input}=\\eta_D h_{SM}^{1\\gamma},\\quad [h_D,h_\\gamma]_{\\mathcal R+\\mathrm{span}(h_{SM})},\\quad \\eta_D=\\mathrm{unknown}",
      computableExpression:null,inputSymbols:["point_static_known_IR_closed_component","same_spectrum_tree_recoil_FF_family","unassigned_tree_weak_input_response"],
      outputSymbols:["conditional_recoil_input_enlarged_source_quotient"]},
  ],[
    "An input-order addendum admits eta_D*hSM before enlarged quotient values. This term is alpha*rho from a tree calibration response; removing an additive constant alone does not remove it. It is not a photon loop on an EW-generated mass/contact source.",
    "Finite scalar nuisance spans have ranks4,5,7,8 for recoil, leading FF/P, leading mass-input tangents and a separately labelled broader recoil-calibration envelope. The last is not promoted into an additional same-order source amplitude. Fixed seeds2..7 and64/32/128 grids use no measured or target residual selection.",
    "Both source functions survive rational plus SM-input projection. A nonconstant Born D/SM ratio times the Coulomb branch distinguishes D from the SM input function; the Pauli shape is threshold analytic with logarithmic formal continuation. This establishes mathematical point/EFT rank2, not experimental identifiability or sensitivity.",
    "Only the declared fixed pole/Thomson input route is analyzed. Current/source matching completeness, higher-order nonlocal coefficients and physical truncation bounds remain open. An unrestricted unmatched physical remainder could cancel the class; no physical prediction, new observable branch, data fit or source strength follows.",
  ]);
for(const badge of [recoilRemainderOrderAudit,treeInputNonlocalQuotient]){
  badge.units=[{symbol:"E_me_delta_M",unit:"MeV",quantity:"energy_mass_or_fixed_release",dimensionSignature:"energy"},
    {symbol:"rho_D_Cgamma",unit:"MeV^-1",quantity:"independent_point_source_coordinate",dimensionSignature:"energy^-1"},
    {symbol:"P_sV_sA",unit:"MeV^-2",quantity:"unassigned_enhanced_P_or_current_slope",dimensionSignature:"energy^-2"},
    {symbol:"eta_D",unit:"MeV",quantity:"unknown_tree_rate_input_response_per_source",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-recoil-order-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-recoil-input-order-addendum-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-recoil-order-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_recoil_order_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_recoil_order_projection_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_recoil_order_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/html/nucl-th/0402100v2"},
    {kind:"literature_ref",id:"https://arxiv.org/html/2306.03138v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_recoil_order_v1.py","scripts/research/electron_neutron_beta_recoil_order_symbolic_v1.py"];
}

const transitionTensorMatching = make("electron.neutron_beta.transition_tensor_matching_functional",
  "Transition-tensor source kernels and same-scheme inner matching functional",
  "Action-derived completeD and Pauli/Fermi kernels pass the independent point-pole replay; a subtracted hadronic matching interface explicitly requires unavailable physical inputs.",
  "diagnostic","model",[
    {id:"neutron_transition_tensor_Ward_matching_v1",role:"definition",operatorKind:"noncomputable_reference",
      displayLatex:"T_+^{a\\mu}=i\\int e^{i\\ell x}\\langle p|T J_{EM}^a(x)J_W^\\mu(0)|n\\rangle,\\quad \\ell_aT_+^{a\\mu}=-H^\\mu",
      computableExpression:null,inputSymbols:["renormalized_QCD_tensor","one_current","first_external_jet","OPE_LEFT_EV_maps"],outputSymbols:["unexecuted_physical_inner_matching"]},
  ],[
    "Fourier +i ell.x, full V-A weak current and charge commutator +JW fix ell.T=-H; loop l=-ell and F=-T(-l)/(2sqrt(mn mp)) fix l.F=-h.",
    "The completeD electron and hadron/source contacts, Pauli transversality, external fields and mass convention are retained. Point-pole replay precedes synthetic structure tests and reproduces both virtual interferences and the same real/soft join.",
    "Same-scheme full-minus-point soft subtraction alone is not UV finite. The full source-bundle OPE subtraction, MSbar addback, LEFT boundary once and finite d-dimensional EV conversion remain explicit; no ordinary SM-box number substitutes for new-source matching.",
    "A proper hadronic EM-EM-W three-current, external LSZ/mass embedding and physical GF/Vud response are independent required inputs; the EM-W tensor alone is not the complete electromagnetic correction.",
    "The free-quark tree OPE and separator-cancellation toy are executed controls. Source-specific physical QCD OPE coefficients, finite LEFT/EV maps and hadronic moments are unknown, not assigned zero; no physical matching execution follows from interface presence.",
    "EW/Q5 input evolution and the point outer component enter once. No extra photon loop is applied to EW-generated contacts and no physical-to-QCD mass split is inferred from physical neutron release.",
  ]);
const hadronicSourceCompleteness = make("electron.neutron_beta.hadronic_source_completeness_gate",
  "Open physical source-completeness gate beyond point18",
  "Ward-preserving hard-tensor controls expose lower-degree admission and first-jet requirements while separating amplitude power counting from the static spectral image.",
  "diagnostic","model",[
    {id:"neutron_hard_source_lower_degree_admission_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"O_S=1_N\\otimes P_L,\\quad O_T=\\sum_i\\sigma_N^i\\otimes i\\sigma^{0i}P_L,\\quad 2+2(2+8)=22",
      computableExpression:null,inputSymbols:["hard_tensor_and_source_symmetries","off_forward_jet","dimensionful_S_T_matching"],outputSymbols:["open_physical_source_completeness_gate"]},
  ],[
    "An even gapped transverse algebraic deformation admits a lower-light-degree scalar term in both source kernels. It is not authenticated QCD data, a positivity/discrete-symmetry proof or an actual nonzero QCD coefficient.",
    "Point18 physical completeness is not established. Candidate22 includes two lower-degree S/T structures per source but is not a full physical basis theorem; missing moments cannot be inferred from gauge or quotient closure.",
    "With varying light release the candidate amplitude rank is10 per source; fixed-release rank8 trades S/T for degree-one operators using 1/delta and therefore is not uniform analytic light-LEC reduction.",
    "Strict-static candidate22 spectral rank5 and unchanged null weights do not establish amplitude completeness. One covariant S/T completion produces 1/W at first light order within the already sealed R4 family; no new rational quotient is computed.",
    "A forward-zero Ward-preserving first-jet deformation shows that forward T and EM Ward alone do not fix the generic interface; actual QCD off-forward data or a proved reduction is required. The algebraic test is not an authenticated QCD tensor.",
    "The physical gate remains open pending full spin/isospin inelastic tensors and subtraction functions, first jets/IB insertions, proper three-current and LSZ inputs, OPE/LEFT/EV finite maps and physical GF/Vud response. No strengths, truncation bound, source conversion, fit, sensitivity or proof promotion follows.",
  ]);
for(const badge of [transitionTensorMatching,hadronicSourceCompleteness]){
  badge.units=[{symbol:"l_q_me_E_delta",unit:"MeV",quantity:"external_or_loop_energy_coordinate",dimensionSignature:"energy"},
    {symbol:"rho_D_Cgamma",unit:"MeV^-1",quantity:"independent_source_coordinate",dimensionSignature:"energy^-1"},
    {symbol:"dimensionful_S_T_matching",unit:"MeV",quantity:"unassigned_lower_degree_hard_coefficient",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-hadronic-tensor-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-hadronic-tensor-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_hadronic_tensor_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_hadronic_matching_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_hadronic_tensor_completion_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_hadronic_tensor_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/abs/2410.21404v3"},
    {kind:"literature_ref",id:"https://arxiv.org/abs/2110.11532v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_hadronic_tensor_v1.py","scripts/research/electron_neutron_beta_hadronic_matching_v1.py","scripts/research/electron_neutron_beta_hadronic_tensor_completion_v1.py"];
}

const quarkOPESubtraction = make("electron.neutron_beta.quark_OPE_source_subtraction",
  "Executed perturbative quark OPE subtraction for completeD and Pauli/Fermi",
  "Independent d-dimensional Compton and proper-current source chains reproduce the full raw27/Q5 poles and provide the finite addback in a frozen radial separation prescription.",
  "diagnostic","model",[
    {id:"quark_OPE_source_MSbar_addback_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\mathcal A_{sub}^{r}=R(4)\\ln(\\mu_R^2/\\Omega^2)-2R'(4),\\quad K=(-4/3,8/3,-10/3,7/6,4/3)^T",
      computableExpression:null,inputSymbols:["raw27_source_vertices_d","minimal_field_mass_poles","muR_Omega","zero_epsilon_EV_scheme"],outputSymbols:["Q5_source_subtraction_addback"]},
  ],[
    "Tree-quark OPE at alpha_s^0, one electromagnetic loop and first light degree; external pd,pu,pe and symbolic MS masses remain independent. All raw27 chains retain d dependence before Laurent/P4/EOM.",
    "Independent direct tensor and covariant source routes agree exactly in d. Archived homogeneous and product assemblers are read only after new contraction for comparison; no coefficient is filled from desired closure.",
    "Proper quark EM-EM-W and ordinary fields occur for SM and D. First e*Cgamma product requires the induced electron field/mass source but no pure quark photon loop; that addition would cost another loop. EW-generated contacts receive no extra photon loop.",
    "chi_Omega=l4/(l2-Omega2)^2 is applied after homogeneous angular contraction. Minimal normalization pole compensators have zero finite constants; their logarithmic representatives use the same separator. Finite subtraction constants are not the full finite light-mass partonic amplitude or hadronic inner LECs.",
    "Full25 homogeneous Q5 and5 product poles match independently, including nonzero opposite-chirality md rank2 EV. Actual source separator differences and scale derivatives cancel; the auxiliary Omega is not a fitted physical scale.",
    "Independent dense full propagators, EM Ward, gauge and omitted-proper/field controls pass. Physical tensors, hadronic matrix elements, off-forward/IB/three-current data, finite LEFT boundary and real GF/Vud/current extraction remain unknown; no physical completion or error bound follows.",
  ]);
const quarkOPEFiniteMap = make("electron.neutron_beta.quark_OPE_finite_Q5_EV_map",
  "Calculated finite Q5/EV source and same-state EOM map",
  "Independent finite derivative and mass evanescent insertions reproduce65 entries, preserving the extended source pairing and the finite electron mass/EOM dictionary.",
  "diagnostic","model",[
    {id:"quark_OPE_zero_EV_inverse_transpose_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"E_{zero}=E_{MS}-aF_{EP}^{T}O_{Q5},\\quad C_{zero}=T^{-T}C_{MS}",
      computableExpression:null,inputSymbols:["derivative_EV6","mass_EV7","Q5_source_coordinates","same_pole_mass_bridge"],outputSymbols:["finite_EV_Q5_pairing_map"]},
  ],[
    "The six derivative and seven mass zero-epsilon EV definitions are fixed. New contractions reproduce30 derivative and35 mass finite entries; integer Clifford enumeration independently checks the rank identities.",
    "Epsilon-times-pole finite terms survive because d contraction precedes P4/EOM. Raw27 pole and finite amplitudes obey the full Q5 quotient on24 synthetic massive states; masses are algebra probes, not fitted physical inputs.",
    "The extended18 operator/coefficient maps preserve inverse-transpose pairing exactly. The same-pole electron MS mass/EOM intertwiner is explicit; completeD has no tree electron-M bridge and a generated one-loop M bridge is beyond this order.",
    "These finite EV and subtraction maps do not authenticate arbitrary tree-EV boundaries, full off-shell BRST closure, finite physical hadronic matching or actual low-energy S/T values. Forward/off-forward source-completeness gates remain independent.",
  ]);
for(const badge of [quarkOPESubtraction,quarkOPEFiniteMap]){
  badge.units=[{symbol:"muR_Omega_momentum_mass",unit:"GeV",quantity:"renormalization_auxiliary_or_symbolic_light_energy",dimensionSignature:"energy"},
    {symbol:"Q5_coefficient_Pgamma",unit:"GeV^-3",quantity:"dimension7_Wilson_or_photon_Fermi_product_coordinate",dimensionSignature:"energy^-3"},
    {symbol:"R_K_F_EP",unit:"1",quantity:"perturbative_pole_finite_or_EV_map",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-quark-ope-subtraction-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-quark-ope-subtraction-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_quark_ope_subtraction_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_quark_ope_subtraction_ev_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_quark_ope_subtraction_receipt_v1.json"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_quark_ope_subtraction_v1.py","scripts/research/electron_neutron_beta_quark_ope_subtraction_ev_v1.py"];
}

const localHardJetBasis = make("electron.neutron_beta.local_hard_jet_symmetry_basis",
  "Bounded symmetry-complete local one-nucleon dipole jet",
  "An exhaustive rotation/Clifford generator, exact EOM identities and covariant realizations prove2 leading plus8 first-degree coordinates per declared dipole source under explicit vacuum/chiral/analyticity assumptions.",
  "diagnostic","model",[
    {id:"local_dipole_hard_jet_quotient_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\{S,\\sigma\\cdot t\\}\\oplus\\{ES,WS,m_eL^0,\\sigma\\cdot p_e S,\\sigma\\cdot k S,E\\sigma\\cdot t,m_e\\sigma\\cdot L,W\\sigma\\cdot t\\}",
      computableExpression:null,inputSymbols:["dipole_eR_spurion","local_analytic_hard_jet","vacuum_on_shell_nucleons","PL_massless_neutrino"],outputSymbols:["bounded_local_jet_10_per_source"]},
  ],[
    "The hard local functional has a nonzero hadronic gap and an analytic first external-Q jet, with no inverse light parameter, medium vector or right neutrino. Q/M recoil of lower-degree operators is retained; degree1 times another recoil is degree2.",
    "Dipole eR electron chirality at me0 forces odd-gamma lepton terms to carry an electron mass spurion. PL neutrino alone is insufficient; dropping this source assumption admits a covariant unsuppressed opposite-chirality vector counterexample.",
    "Two leading rotation scalars and12 first-degree generators reduce by4 symbolic EOM relations to8. A nonzero exact on-shell10-by10 minor proves generic uniform independence; fixed-release rank8 uses a forbidden inverse-delta reduction if used to erase lower-degree coefficients.",
    "All10 coordinates have local Lorentz-covariant realizations with nucleon derivative P/(mn+mp), including fixed S/T recoil. Pseudoscalar is a first-degree descendant; the chiral tensor dual removes an independent pseudotensor. No parity is imposed on the full weak amplitude.",
    "Candidate22 is a complete kinematic local jet only for the declared SM degree0 and two dipole degree0/1 slice; it is not a count of independent flavor/IB LECs. Strong P/T transform the external sources, and EM/IB prevents imposing exact G parity on this bundle.",
    "Over analytic delta-dependent coefficient functions there are8 minimal covariant generators per dipole source. The two leading S/T delta slopes supply2 additional independent Taylor parameters, giving10 constant jet coordinates; no inverse delta or free10-generator module over that ring is asserted.",
    "Raw27/Q5/source maps and inverse-transpose pairing are retained. The symbolic tree hadronic matrix has unknown form factors and is rectangular, not an invertible physical quark-to-hadron conversion. Symmetry admission does not establish perturbative or nonperturbative coefficient generation.",
  ]);
const localJetQuotientCoverage = make("electron.neutron_beta.local_jet_existing_quotient_coverage",
  "Existing static, shared-current and broad R4 local-coverage audit",
  "All admitted local unpolarized terms lie in the already frozen scalar R4 family, while strict-static and narrower shared-current families can retain an independently admitted Cgamma recoil mode.",
  "diagnostic","model",[
    {id:"local_jet_existing_R4_coverage_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\mathcal I_{local}^{(0,1)}\\subset\\operatorname{span}\\{1,E,1/E,1/W\\}",
      computableExpression:null,inputSymbols:["bounded_local_jet_10_per_source","fixed_S_T_recoil_phase","sealed_R4_null_weights"],outputSymbols:["conditional_local_quotient_coverage"]},
  ],[
    "Exact weak-parameter monomials of all local traces and lower-degree S/T recoil/phase lie in the already sealed R4; no rational nuisance, seed, joint rank or projection is enlarged.",
    "Strict-static terms lie in1 and1/E, but the fixed static weights do not remove the admitted1/W completion. The old narrower shared tree-current family has no independent Cgamma recoil row and does not establish full new local matching coverage.",
    "A scalar covariant local operator with its physical weak/EM spurions and Hermitian conjugate is a valid symmetry-admitted counterexample to that narrower coverage claim. Its actual QCD coefficient is unknown; a toy transverse tensor is not used as physical occurrence evidence.",
    "The broad scalar R4 projector already removes each admitted local source column under the bounded theorem. Nonlocal extraction/current functions, higher-degree photon recoil, input conversion and physical error bounds remain independent open gates.",
    "Independent W/B and separately labelled high B0 retain induced low eB. The NEW fixed-order1TeV coordinate packet is preserved, with no old archive, neutral or AV18 coefficient import and no source strength, fit, sensitivity or certificate.",
  ]);
for(const badge of [localHardJetBasis,localJetQuotientCoverage]){
  badge.units=[{symbol:"E_W_me_delta_M",unit:"MeV",quantity:"external_light_or_hard_nucleon_energy",dimensionSignature:"energy"},
    {symbol:"lower_degree_source_local_coefficient",unit:"MeV",quantity:"unassigned_coefficient_relative_to_dimension7_source",dimensionSignature:"energy"},
    {symbol:"first_degree_local_coefficient",unit:"1",quantity:"unassigned_dimensionless_jet_coefficient",dimensionSignature:"1"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-local-symmetry-basis-intake-2026-10-24.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-local-symmetry-basis-result-2026-10-24.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_local_symmetry_basis_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_local_symmetry_basis_covariant_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_local_symmetry_basis_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/html/2112.07688v3"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_local_symmetry_basis_v1.py","scripts/research/electron_neutron_beta_local_symmetry_basis_covariant_v1.py"];
}

const elasticPoleWindow = make("electron.neutron_beta.elastic_nucleon_pole_window",
  "Authenticated finite-window elastic Born source component",
  "Primary EM and separately retained lattice axial form factors supply an executed convention-dependent nucleon-pole component of completeD and Pauli matching, with the physical complement left open.",
  "diagnostic","model",[
    {id:"elastic_Born_finite_window_functional_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\kappa^{win}_{s,b}=\\Pi_b\\int_{0.05<Q<0.50\\,{\\rm GeV}}\\!\\frac{d^4l}{i\\pi^2}\\,[\\mathcal K_s(F_{Born}-F_{point})+\\mathcal C_s(h-h_0)]",
      computableExpression:null,inputSymbols:["authenticated_EM_free16_covariance","separate_ETMC_GA_GP_blocks","fixed_Born_contact_continuation","same_residue_point_tensor"],outputSymbols:["elastic_window_leading_ST","elastic_window_connected_first8"]},
  ],[
    "Finite Euclidean Q in[0.05,0.50]GeV, metric(+---), relativistic2E states and full nucleon V-A. D factors ae*rhoD and Pauli factors e*Cgamma/(16pi2) are stripped; this is not a full Minkowski elastic inner constant or MSbar finite boundary.",
    "Borah2003.13640v2 iso1 kmax8 free16 covariance is authenticated against the primary archive. Magnetic normalization and four sum rules are retained; kmax9 is a fit comparison, not an error bound.",
    "ETMC2309.05774v2 Nf2+1+1 GA and GP are separate pure-QCD response blocks, not a fully matched physical weak current. No GA-GP or EM-axial cross covariance or total physical error is invented; near-zero analytic z continuation is a model convention.",
    "Both nucleon pole orderings and the straight-path weak contact obey l.F=-h. Both completeD source contacts, Pauli factor2 and the same-residue static point subtraction are retained. No old outer/real or ordinary SM box value is added.",
    "The original PV-only Wick static point failed the integrated heavy-mass limit and is retained as evidence. A post-run addendum supplies the missing -pi*delta(x)/Q Feynman distribution; final coefficients include its leading subtraction, covariance response and fixed tensor-recoil shift without FF retuning.",
    "The first8 projection is connected only. Full-minus-point hadron LSZ/mass, proper EM-EM-weak current, inelastic/outside-window, actual quark OPE matrix elements, LEFT finite boundary and physical GF/Vud input remain unknown. A bare Q5 coefficient is not a nucleon coefficient.",
    "The fixed recoil completion of leading S/T precedes the8-coordinate first-degree projection. Ward, source-kernel transversality, numerical quadrature, point and regulator controls establish the declared component, not full physical matching or a nonlocal error bound.",
    "Independent W/B and separately labelled high B0 retain induced low eB. NEW fixed-order1TeV coordinates stay separate; no oldNEW conversion, neutral-response or AV18 matching number is imported.",
  ]);
const elasticBornConvention = make("electron.neutron_beta.elastic_Born_convention_response",
  "Elastic Born split response to an off-shell EOM vertex",
  "A transverse regular EM EOM vertex changes the finite pole component without changing on-shell residues; unassigned coefficients and a compensating non-pole remainder expose the convention dependence.",
  "diagnostic","diagnostic_gate",[
    {id:"elastic_offshell_EOM_convention_response_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta\\Gamma_N^a=\\frac{c_N}{2M_0}(S_N^{-1}T_N^a+T_N^aS_N^{-1}),\\quad l_aT_N^a=0,\\quad\\Delta F_{nonpole}=-\\Delta F_{pole}",
      computableExpression:null,inputSymbols:["fixed_Born_contact_continuation","unknown_cp_cn","on_shell_EM_residues"],outputSymbols:["elastic_window_cp_cn_derivatives"]},
  ],[
    "T_N^a=(l2*gamma^a-l^a*slash(l))/M0^2 times the normalized magnetic profile is regular and transverse. The EOM insertion vanishes between two on-shell nucleons and cancels an internal pole into a contact.",
    "The nonzero calculated derivatives describe the declared elastic split. cp and cn have no assigned values or prior; this is not evidence of a physical nonzero source or a physical error estimate.",
    "The compensating non-pole shift preserves the full transition tensor. Neither this convention family nor a Ward identity supplies the missing transverse hadronic data, proper three-current/LSZ terms or finite physical matching boundary.",
  ]);
for(const badge of [elasticPoleWindow,elasticBornConvention]){
  badge.units=[{symbol:"elastic_window_leading_ST",unit:"GeV",quantity:"finite_window_leading_amplitude_coefficient_with_loop_factors_stripped",dimensionSignature:"energy"},
    {symbol:"elastic_window_connected_first8",unit:"1",quantity:"connected_first_degree_Born_window_coordinates",dimensionSignature:"1"},
    {symbol:"elastic_window_cp_cn_derivatives",unit:"GeV",quantity:"leading_window_response_per_dimensionless_offshell_convention_parameter",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-elastic-pole-intake-2026-10-25.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-elastic-pole-result-2026-10-25.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_elastic_pole_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_elastic_pole_projection_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_elastic_pole_point_distribution_v1.py"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-elastic-pole-point-prescription-addendum-2026-10-25.md"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_elastic_pole_receipt_v1.json"},
    {kind:"literature_ref",id:"https://arxiv.org/abs/2003.13640v2"},
    {kind:"literature_ref",id:"https://arxiv.org/html/2309.05774v2"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_elastic_pole_v1.py","scripts/research/electron_neutron_beta_elastic_pole_projection_v1.py"];
}

const elasticLowLocalJoin = make("electron.neutron_beta.elastic_low_local_join",
  "Corrected low elastic local jet and separator join",
  "Analytic external derivatives and an explicit soft-region argument extend the declared connected Born local jet below0.05GeV; finite-kinematic nonlocal terms remain separately conditional.",
  "diagnostic","model",[
    {id:"elastic_low_local_separator_join_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\kappa_{Born}^{(0,1)}(0,s)+\\kappa_{Born}^{(0,1)}(s,0.50)=\\kappa_{Born}^{(0,1)}(0,0.50)",
      computableExpression:null,inputSymbols:["corrected_Born_point_distribution","authenticated_EM_ETMC_blocks","analytic_external_jet","separator_s"],outputSymbols:["low_elastic_local_ST_GeV","low_elastic_local_first8","joined_elastic_local_ST_GeV","joined_elastic_local_first8"]},
  ],[
    "Same authenticated EM/CVC and separately retained ETMC GA/GP Born convention, GeV units, metric(+---), relativistic2E states and stripped D ae*rhoD or Pauli e*Cgamma/(16pi2) source factors. Independent W/B and separate high B0 retain induced low eB; NEW fixed-order1TeV coordinates stay distinct.",
    "The PV-only parent arrays are not final matching. The -pi*delta(x)/Q Feynman static-point distribution is subtracted once in each region and the corrected leading tensor fixes its first-degree recoil projection.",
    "Analytic propagator and FF/contact Hessian derivatives replace a finite h nearQ0. The degree0 density vanishes atQ0 and degree1 density is integrable under the stated region/soft subtraction; no Taylor expansion through the finite-kinematic pinch is used as its numerical value.",
    "The local join is checked at separators0.03,0.05,0.08GeV with upperQ0.50GeV and an independent whole-region quadrature. It is a conditional Born component, not full physical matching, a nonlocal error bound or a literal full Minkowski elastic inner constant.",
    "EM fit and separate axial covariance are conditional linearized blocks. Missing cross covariance, first8/model/continuation error and all inelastic/OPE-matrix-element, D proper three-current/LSZ/current, finite LEFT/EV and EM/IB/GF/Vud inputs remain unknown.",
  ]);
const elasticFiniteSoftContour = make("electron.neutron_beta.elastic_finite_soft_contour_gate",
  "Finite-kinematic elastic crossed-pole and recoil-soft boundary",
  "The low component retains the actual electron/proton pole residues and a calculable finite-state connected D soft logarithm; a finite inclusive nonlocal response cannot be inferred from the local jet.",
  "diagnostic","diagnostic_gate",[
    {id:"elastic_finite_soft_contour_identity_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"A_F=I^{PV}_{Wick}-P_\\delta+\\frac2\\pi\\int d^3l\\,[\\theta(b_p)Res_p-\\theta(-a_e)Res_e]",
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","same_Born_contact_tensor","Feynman_i0","static_point_distribution"],outputSymbols:["conditional_finite_elastic_contour_functional"]},
    {id:"elastic_connected_D_recoil_soft_log_v1",role:"definition",operatorKind:"noncomputable_reference",
      displayLatex:"L_D=\\mathcal C(\\beta_{ep})B_D[h(q)]-\\mathcal C(\\beta_{e0})B_D[h_0],\\quad\\mathcal C(\\beta)=-4[\\operatorname{atanh}\\beta-i\\pi]/\\beta",
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","same_zero_transfer_residue","full_Born_one_current"],outputSymbols:["connected_D_soft_log_matrix"]},
  ],[
    "Frozen electron energies0.6,0.9,1.2MeV and cos(theta_e,nu)=.25 satisfy exact on-shell conservation in the conditional physical-mass-like reference. beta stays away from threshold; no endpoint/threshold extrapolation is made.",
    "Electron positive-energy poles cross quadrantIII and proton positive-energy poles cross quadrantI; neutron rest positive-energy poles do not cross. Their compact spatial support lies below the separators. A naked finite-external Wick ball is not a Feynman low-region value.",
    "At uniform light scaling tau the full-minus-same-point leading soft/potential source cancels through degree1 after the prescribed distribution/region treatment. The actual connected D log difference starts at degree2 and is retained; Pauli has no zero-photon weak Born IR logarithm at this coupling order.",
    "The connected D cusp/log uses Feynman gauge xi1, includes a Coulomb phase and is not the full LSZ+real-inclusive coefficient or a separately gauge-independent piece. Its finite nonlocal constant, recoil-inclusive subtraction and unrestricted massless finite-state response remain uncomputed requirements; the bare virtual lambda limit cannot be promoted to a finite response.",
    "Upper closing-contour/outside-window and non-pole compensation stay independent. Off-shell cp/cn remain unassigned, with a compensating non-pole shift. A local separator identity cannot fill those terms or turn the Born split into an observable.",
  ]);
for(const badge of [elasticLowLocalJoin,elasticFiniteSoftContour]){
  badge.units=[{symbol:"separator_s",unit:"GeV",quantity:"artificial_internal_Euclidean_radial_separator",dimensionSignature:"energy"},
    ...["low_elastic_local_ST_GeV","joined_elastic_local_ST_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"leading_local_amplitude_coordinates",dimensionSignature:"energy"})),
    ...["low_elastic_local_first8","joined_elastic_local_first8"].map(symbol=>({symbol,unit:"1",quantity:"first_external_degree_local_coordinates",dimensionSignature:"1"})),
    {symbol:"connected_D_soft_log_matrix",unit:"GeV",quantity:"connected_virtual_amplitude_log_coefficient_per_stripped_source",dimensionSignature:"energy"}];
  badge.sourceRefs=[{kind:"doc",path:"docs/research/electron-neutron-beta-elastic-low-intake-2026-10-26.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-elastic-low-contour-derivation-2026-10-26.md"},
    {kind:"doc",path:"docs/research/electron-neutron-beta-elastic-low-result-2026-10-26.md"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_elastic_low_v1.py"},
    {kind:"repo_module",path:"scripts/research/electron_neutron_beta_elastic_low_contour_v1.py"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_elastic_low_receipt_v1.json"},
    {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_elastic_pole_receipt_v1.json"}];
  badge.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_elastic_low_v1.py","scripts/research/electron_neutron_beta_elastic_low_contour_v1.py"];
}

const finiteEpSubtraction = make("electron.neutron_beta.finite_ep_subtraction_obstruction",
  "Finite ep charge-pole subtraction and isolated-contour obstruction",
  "Resolved Feynman integrals calculate a finite complex charge-pole kernel and test an extra static-reference i0 logarithm; the full recoil-inclusive Born response remains open.",
  "diagnostic","model",[
    {id:"finite_ep_static_reference_endpoint_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`R_{ref}(\eta)=\Sigma_{ref}\ln(\mu_\eta^2/\eta)+B_{ref}+o(1)`,
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","same_zero_transfer_residue","photon_mass","positive_eta"],outputSymbols:["static_reference_log_GeV","auxiliary_reference_finite_GeV"]},
    {id:"finite_ep_chargepole_subtracted_master_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`C_0^{fin}=\lim_{\lambda\to0}\{C_0-(\chi-i\pi)\ln(\mu_s/\lambda)/\sqrt{(p_e\cdot p_p)^2-m_e^2m_p^2}\}`, 
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","mu_soft"],outputSymbols:["finite_chargepole_C0_GeVminus2","finite_connected_chargepole_D_GeV"]},
    {id:"finite_ep_universal_real_virtual_log_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`2\operatorname{Re}(\mathcal C+4)+4H_1=0,\quad H_1=2(\chi/\beta_{ep}-1)`,
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","electron_track_inclusive_prescription"],outputSymbols:["universal_soft_log_residual"]},
  ],[
    "Same sealed conditional Borah/ETMC Born model, h0 with GA0=1.245, Feynman xi1, GeV natural units and exact0.6,0.9,1.2MeV electron states. Complex amplitudes and stripped source factors are retained.",
    "The isolated static-reference crossed electron residue can contain a nonzero ln(1/eta) even at fixed positive photon mass. Its auxiliary finite remainder is not a physical counterterm; the matching Wick partner must cancel this artifact before a finite contour sum is assigned.",
    "The covariant scalar charge-pole triangle and its same-static-point subtraction are calculated components, not the full form-factor Born numerator/contact integral. The independently unexecuted known Born complement is distinct from unavailable physical hadronic data.",
    "Conserved ep soft radiation and external-leg IR terms cancel the universal real logarithm. Exact real-minus-soft including hard photons, finite physical current/LSZ and proper hadronic three-current remain separate; no complete recoil-inclusive response is assigned.",
    "Artificial separator identities test the static point operator in safe annuli. They do not establish the unexecuted full Wick/residue join, an inelastic/upper/OPE/LEFT/EV completion, a physical error bound or certification.",
    "Independent W/B, separate high-scale B0 with induced low eB and NEW fixed-order1TeV coordinates remain distinct. No neutral, AV18 or old fitted coefficient is imported.",
  ]);
finiteEpSubtraction.units=[
  ...["static_reference_log_GeV","auxiliary_reference_finite_GeV","finite_connected_chargepole_D_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"conditional_stripped_source_amplitude",dimensionSignature:"energy"})),
  {symbol:"finite_chargepole_C0_GeVminus2",unit:"GeV^-2",quantity:"IR_subtracted_scalar_triangle",dimensionSignature:"energy^-2"},
  {symbol:"universal_soft_log_residual",unit:"1",quantity:"universal_real_virtual_IR_cancellation",dimensionSignature:"1"},
];
finiteEpSubtraction.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-finite-ep-contour-intake-2026-10-26.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-finite-ep-result-2026-10-26.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_finite_ep_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_finite_ep_join_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_finite_ep_receipt_v1.json"},
];
finiteEpSubtraction.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_finite_ep_v1.py","scripts/research/electron_neutron_beta_finite_ep_join_v1.py"];

const jointReferenceContour = make("electron.neutron_beta.joint_reference_contour_kernel",
  "Paired Wick/reference contour and exact finite Born annuli",
  "The actual static reference Wick and crossed kernels are paired before integration, yielding finite complex matrices while retaining the exact remaining soft Born functional.",
  "diagnostic","model",[
    {id:"joint_reference_energy_kernel_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`K_e=-I_e+2\pi\theta(-a_e)=\pi-I_{smooth},\quad L_{Wick,ref}=-\Sigma`,
      computableExpression:null,inputSymbols:["finite_external_on_shell_state","same_zero_transfer_residue","common_Feynman_eta","Euclidean_ball_R"],outputSymbols:["finite_joint_reference_matrix_GeV"]},
    {id:"joint_reference_full_Born_remainder_contract_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`J_{Born}(R)=J_{ref}(s)+H_{Born-point}(s,R)+S_{full}(s)`,
      computableExpression:null,inputSymbols:["finite_joint_reference_matrix_GeV","exact_full_Born_annulus_GeV","unexecuted_soft_full_Born_functional"],outputSymbols:["conditional_full_Born_join"]},
  ],[
    "Same frozen Borah/ETMC Born convention, GA0=1.245, xi1, exact finite recoil states and stripped independent D/Pauli source factors. The energy integral includes both photon poles, both electron poles, the static pole and the completeD source contact.",
    "The electron Wick jump and crossed residue cancel at the kernel level under common positive eta. The remaining two-sided radial pole is integrated by PV plus discontinuity; its finite result is not an eta-intercept fit or a zero-filled counterterm.",
    "Full Born annuli retain both nucleon orderings, weak contact, D hadron-source and D electron-source contacts. The remaining full soft Born Wick/residue functional is specified separately and is known unexecuted work, not a missing physical LEC.",
    "The finite charge-pole projection remains reusable but is not a replacement for the actual numerator/contact complement. Reference-only photon subtraction and safe-annular identities do not establish the full finite Born or recoil-inclusive response.",
    "Physical proper hadronic three-current/current/LSZ, inelastic/upper/OPE-matrix-element, finite LEFT/EV, physical input and covariance/model errors remain independent. Real-minus-soft/hard-photon and external finite assembly remain separate known calculations.",
    "Independent W/B, high-scale B0 with induced low eB and distinct NEW fixed-order1TeV coordinates remain separate. No neutral/AV18/old-Wilson/a_e/RbCs number, source fit, sensitivity or certification is supplied.",
  ]);
jointReferenceContour.units=[
  ...["finite_joint_reference_matrix_GeV","exact_full_Born_annulus_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"conditional_stripped_source_amplitude_matrix",dimensionSignature:"energy"})),
  {symbol:"common_Feynman_eta",unit:"GeV^2",quantity:"auxiliary_Feynman_prescription_regulator",dimensionSignature:"energy^2"},
  {symbol:"Euclidean_ball_R",unit:"GeV",quantity:"conditional_Wick_domain_cutoff",dimensionSignature:"energy"},
];
jointReferenceContour.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-joint-ep-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-joint-ep-derivation-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-joint-ep-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_joint_ep_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_joint_ep_receipt_v1.json"},
];
jointReferenceContour.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_joint_ep_v1.py"];

const fullSoftBornVirtualJoin = make("electron.neutron_beta.full_soft_born_virtual_join",
  "Full soft Born matrix and finite-state virtual join",
  "The complete finite-external Born soft numerator and physical ep cut are integrated and joined to the same reference/annular matrices, while real/external and physical matching remain separate.",
  "diagnostic","model",[
    {id:"full_soft_Born_ep_PV_operator_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`S_{full}=\int_{Q_E<s}[F_{full}K+c_e(h-h_0)]+R_{full},\quad p-e=(k_*^2-k^2)A`,
      computableExpression:null,inputSymbols:["same_full_Born_contact_model","finite_external_on_shell_state","common_eta_lambda","soft_separator_s"],outputSymbols:["full_soft_Born_on_shell_matrix_GeV"]},
    {id:"full_soft_Born_finite_state_boundary_join_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:String.raw`J_{Born}(R)=J_{ref}(s)+H(s,R)+S_{full}(s),\quad \partial_sJ_{Born}=0`,
      computableExpression:null,inputSymbols:["full_soft_Born_on_shell_matrix_GeV","sealed_joint_reference_annulus_matrix"],outputSymbols:["finite_virtual_Born_on_shell_matrix_GeV"]},
  ],[
    "Same frozen Borah/ETMC Born convention, h0 GA0=1.245, xi1, finite states, source factors D=ae*rhoD and Pauli=e*Cgamma/(16pi2). Both nucleon orderings, weak path, D source and D electron-source contacts are retained; no static propagator is reintroduced into Sfull.",
    "The physical ep pinch is subtracted at the fixed pair-CM radius and integrated with its PV/discontinuity under common positive eta. Photon/electron signs and negative-energy terms are retained. A loop-energy Cauchy quadrature is not an external Taylor approximation or a fitted coefficient.",
    "Exact on-shell rank compression reconstructs the8x8 EOM matrix and preserves every D/Pauli and vector/GA/GP component. EOM-null off-shell directions are not assigned physical values.",
    "An auxiliary inner cylinder and its full Wick complement reproduce the original Euclidean balls. An independent cylinder/grid refinement and the sealed s=.03,.05,.08 joins test the actual finite-state virtual component.",
    "This is a positive-photon-mass conditional virtual Born function. A connected D log subtraction defines a qualified regulator-dependent function; no massless inclusive constant or empirical uncertainty is inferred.",
    "Exact recoil real-minus-soft/hard photons and external finite assembly remain known next calculations. D proper hadronic3current/current/LSZ, nonpole/inelastic/upper/OPE-matrix-element, finite LEFT/EV and physical-input/covariance/model requirements remain independent.",
    "Independent W/B, labelled high-scaleB0 with induced low eB and NEW fixed-order1TeV coordinates remain separate. No neutral/AV18 number, old-Wilson/a_e/RbCs conversion, solar fit, sensitivity, certificate or radius claim is supplied.",
  ]);
fullSoftBornVirtualJoin.units=[
  ...["full_soft_Born_on_shell_matrix_GeV","finite_virtual_Born_on_shell_matrix_GeV"].map(symbol=>({symbol,unit:"GeV",quantity:"conditional_stripped_source_on_shell_matrix",dimensionSignature:"energy"})),
  {symbol:"soft_separator_s",unit:"GeV",quantity:"artificial_Wick_separator",dimensionSignature:"energy"},
];
fullSoftBornVirtualJoin.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-full-soft-born-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-full-soft-born-derivation-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-full-soft-born-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_full_soft_born_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_full_soft_born_kernels_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_full_soft_born_receipt_v1.json"},
];
fullSoftBornVirtualJoin.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_full_soft_born_v1.py","scripts/research/electron_neutron_beta_full_soft_born_kernels_v1.py"];
fullSoftBornVirtualJoin.sourceRefs.push(
  {kind:"doc",path:"docs/research/electron-neutron-beta-full-soft-born-boundary-repair-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_full_soft_born_boundary_v2.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_full_soft_born_assemble_v2.py"},
);
fullSoftBornVirtualJoin.assumptions.push("The original independent-cylinder numerical failure is preserved. A full-integrand derivative-jump subtraction repairs the auxiliary boundary quadrature without fitting an offset or changing physical inputs/tolerance; the corrected component is qualified separately.");
fullSoftBornVirtualJoin.hintKeys.repoPaths.push("scripts/research/electron_neutron_beta_full_soft_born_boundary_v2.py","scripts/research/electron_neutron_beta_full_soft_born_assemble_v2.py");

const exactRecoilRealExternal = make("electron.neutron_beta.exact_recoil_real_external_component",
  "Exact-recoil real radiation and electron external dictionary",
  "The straight-path elastic model supplies full four-body real-minus-soft functions and electron finite terms; a single-angle D/Pauli virtual snapshot does not supply an inclusive virtual continuum.",
  "diagnostic", "model", [
    {id:"recoil_real_soft_local_subtraction_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"R_{fin}=\\int d\\Phi_4[|A_\\gamma|^2-S],\\quad R=R_{fin}+\\int d\\Phi_4 S",
      inputSymbols:["same_Born_straight_path_radiative_amplitude","exact_four_body_phase_space","conserved_soft_current"],
      outputSymbols:["real_minus_soft_spectrum_SM_D_C"]},
    {id:"recoil_inclusive_virtual_continuum_requirement_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta R_D=2\\Re(M_{SM,0}^*M_{D,1}+M_{SM,1}^*M_{D,0})+R_D^{real}",
      inputSymbols:["full_SM_virtual_angular_continuum","full_D_virtual_angular_continuum","real_minus_soft_spectrum_SM_D_C"],
      outputSymbols:["conditional_inclusive_source_response_not_yet_evaluated"]},
  ], [
    "Same Borah/ETMC model, straight weak path, h0 GA0=1.245, xi1, physical me, D=ae*rhoD and Pauli=e*Cgamma/(16pi2); fully inclusive physical photons with no electron-track recombination.",
    "Both nucleon emission orderings, weak path derivative and direct D photon contacts follow the inherited action. Pauli electron radiation and both SM/D interference orderings are retained; Ward and Low tests do not determine transverse nonpole physical radiation.",
    "Exact four-body recoil phase space and local conserved massive soft subtraction include hard photons. Electron Ze/2 and static-proton Zp/2 are separate; the same-h0 point and field factors occur once. Physical electron mass is held fixed.",
    "The existing virtual matrices sample cn=.25 at three Ee and contain no full SM virtual column. Full SM and D/Pauli angular and common-regulator virtual functions remain known unexecuted model calculations. No full actual inclusive regulator cancellation or physical rate follows from universal soft closure.",
    "Proper hadronic finite current/three-current/LSZ, transverse nonpole/inelastic/upper/OPE/LEFT/EV and physical-input/covariance terms remain unavailable. Independent W/B, high B0 induced low eB and NEW1TeV coordinates remain distinct.",
  ]);
exactRecoilRealExternal.units=[
  {symbol:"real_minus_soft_SM",unit:"GeV^2",quantity:"stripped_SM_electron_track_spectrum",dimensionSignature:"energy^2"},
  {symbol:"real_minus_soft_D_C",unit:"GeV^3",quantity:"stripped_linear_source_electron_track_spectrum",dimensionSignature:"energy^3"},
];
exactRecoilRealExternal.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-recoil-real-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-recoil-real-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_recoil_real_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_recoil_real_assemble_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_recoil_real_receipt_v1.json"},
];
exactRecoilRealExternal.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_recoil_real_v1.py","scripts/research/electron_neutron_beta_recoil_real_assemble_v1.py"];

const centralCommonInclusiveBorn = make("electron.neutron_beta.central_common_regulator_inclusive_born",
  "Central common-angle and common-regulator inclusive Born component",
  "Fresh SM, D and Pauli virtual angular states can be matched to the exact-recoil electron-track real component under the same model and regulator, with physical finite remainders separate.",
  "diagnostic", "model", [
    {id:"central_actual_common_angle_virtual_real_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta_D(E)=\\int dc_\\nu\\,d\\Phi_3\\,2\\Re(M_{SM,0}^*M_{D,1}+M_{SM,1}^*M_{D,0})+R_D(E)",
      inputSymbols:["fresh_full_SM_D_virtual_angular_functions","same_regulator_exact_recoil_real_spectrum"],
      outputSymbols:["conditional_central_radiative_SM_D_C_spectra"]},
    {id:"central_conditional_affine_physical_remainder_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"d\\Gamma=N^2 4m_nm_p[B_{SM}+\\rho_D B_D+a_e\\delta_{SM}+a_e\\rho_D\\delta_D+eC_\\gamma\\delta_C/(16\\pi^2)]+\\mathcal R_{phys}",
      inputSymbols:["conditional_central_radiative_SM_D_C_spectra","independent_physical_finite_remainder"],
      outputSymbols:["conditional_central_component_not_full_physical_rate"]},
  ], [
    "Same Borah/ETMC straight-path model, h0 GA0=1.245, xi1, physical electron pole input, R=.50GeV and electron-track inclusive photon acceptance without recombination. Ee=.9MeV only; independent W/B, high B0 induced low eB and NEW1TeV remain distinct.",
    "SM source -gamma^a Se gamma^mu PL joins D and Pauli with both crossed residues, signed point distribution and on-shell complex matrix reconstruction. Fresh Gauss2/4 states are direct integrations; cn=.25 is a held control, never an angular interpolant.",
    "Actual common photon masses1e-6,1e-7,3e-8GeV are evaluated. Regulator-independent numerators may be shared, but each mass has its own photon poles, angular map and PV/discontinuity. A universal-log comparator is not a finite virtual evaluation and no massless intercept is fitted.",
    "Both D interference orderings and the single Pauli ordering at its retained coupling order are projected with the exact three-body measure before adding the same-normalization four-body real spectrum. Point and electron fields occur once; universal proton IR is separate from proper hadronic finite fields.",
    "Adaptive reference interruption, failed held axial comparison and reader-only error remain preserved. Bounded geometric reference rules and branch-smooth complement refinement change numerical integration only, with the original targets retained.",
    "Physical transverse hard radiative/current/three-current/LSZ, nonpole/inelastic/upper/off-shell compensation, OPE matrix elements, LEFT/EV and physical-input/covariance/model/continuation remain unknown. A conditional cutoff component is not a full physical rate, sensitivity, certificate or radius.",
  ]);
centralCommonInclusiveBorn.units=[
  {symbol:"delta_SM",unit:"GeV^2",quantity:"stripped_central_SM_radiative_spectrum",dimensionSignature:"energy^2"},
  {symbol:"delta_D_C",unit:"GeV^3",quantity:"stripped_central_linear_source_radiative_spectrum",dimensionSignature:"energy^3"},
];
centralCommonInclusiveBorn.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-central-inclusive-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-central-inclusive-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_central_inclusive_kernels_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_central_inclusive_run_v4.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_central_inclusive_assemble_v4.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_central_inclusive_receipt_v4.json"},
];
centralCommonInclusiveBorn.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_central_inclusive_run_v4.py","scripts/research/electron_neutron_beta_central_inclusive_assemble_v4.py"];

const threeEnergyInclusiveBorn = make("electron.neutron_beta.three_energy_common_regulator_inclusive_born",
  "Three discrete energy common-regulator inclusive Born functions",
  "Fresh finite-state SM, D and Pauli angular functions at Ee=.6 and1.2MeV extend the immutable .9MeV control under the same declared model and acceptance.",
  "diagnostic", "model", [
    {id:"three_energy_fresh_state_inclusive_projection_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\delta_s(E_i,\\lambda)=\\int dc_\\nu\\,V_s(E_i,c_\\nu,\\lambda)+R_s(E_i,\\lambda),\\quad E_i\\in\\{0.6,0.9,1.2\\}\\,\\mathrm{MeV}",
      inputSymbols:["fresh_energy_angle_full_SM_D_Pauli_virtuals","matching_exact_recoil_real_functions","immutable_central_control"],
      outputSymbols:["three_discrete_conditional_inclusive_functions"]},
    {id:"discrete_energy_dependence_not_continuous_spectrum_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta_{ij}\\delta_s=\\delta_s(E_j)-\\delta_s(E_i),\\quad\\mathcal R_{phys}(E_i)\\quad\\text{unassigned}",
      inputSymbols:["three_discrete_conditional_inclusive_functions"],outputSymbols:["discrete_model_energy_dependence_not_lifetime"]},
  ], [
    "Same Borah/ETMC model, straight contact16, h0 GA0=1.245, xi1, physical electron pole input, M0, R=.50GeV, mu_soft=.001GeV and fully photon-inclusive electron-track acceptance without recombination. Central endpoint is an immutable control.",
    "State and paired reference caches bind both energy and cosine. Six fresh Gauss2/4 states per new energy and actual lambda1e-6,1e-7,3e-8GeV are evaluated; no central or held-angle interpolation and no fitted massless intercept.",
    "Both D interference orders and the single Pauli order retain exact recoil measures, common source prefactors, same-h0 point/field counting and separate inverse pole/MS input conversion. Missing real mass points are integrated, never replaced by log comparators.",
    "Independent cylinder, contour, quadrature and internal-separator refinement is executed at an actually used angular node for each new energy. Actual summed regulator, angular and changed soft-support comparisons use the original frozen targets.",
    "Only three discrete conditional model functions and their finite differences or ratios are admitted. No continuous spectrum, integrated lifetime, physical full rate, sensitivity, certificate or radius follows.",
    "Proper hadronic current/three-current/LSZ/two-photon contacts, transverse real/virtual compensation, nonpole/inelastic/upper/off-shell, OPE/finite LEFT-EV and physical EM/IB/GF/Vud/covariance/model/continuation remain unassigned. Independent W/B, high B0 induced low eB and NEW1TeV remain separate; no neutral/AV18/old-Wilson/a_e/RbCs coefficient import.",
  ]);
threeEnergyInclusiveBorn.units=[
  {symbol:"delta_SM_Ei",unit:"GeV^2",quantity:"stripped_discrete_SM_radiative_spectrum",dimensionSignature:"energy^2"},
  {symbol:"delta_D_C_Ei",unit:"GeV^3",quantity:"stripped_discrete_linear_source_radiative_spectrum",dimensionSignature:"energy^3"},
];
threeEnergyInclusiveBorn.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-energy-inclusive-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-energy-inclusive-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_energy_inclusive_kernels_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_energy_inclusive_reference_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_energy_inclusive_run_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_energy_inclusive_receipt_v1.json"},
];
threeEnergyInclusiveBorn.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_energy_inclusive_run_v1.py","scripts/research/electron_neutron_beta_energy_inclusive_assemble_v1.py"];

const finitePartonicContact = make("electron.neutron_beta.finite_partonic_completeD_contact_subset",
  "Finite massive completeD contact and external-field component",
  "The three charged-source photon contacts have actual massive finite bubble form factors beyond their old UV addback, with explicit RI-field/MS-mass, Q5/EOM and generated-EV interfaces.",
  "diagnostic","model",[
    {id:"finite_completeD_contact_bubble_component_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"b_{0,v}=\\int_0^1dx\\,(1,1-x)\\ln\\frac{\\mu_R^2}{xm^2+(1-x)\\lambda^2-x(1-x)p^2}",
      inputSymbols:["completeD_three_source_contacts","positive_MS_mass_spurions","nonexceptional_partonic_momenta","NDR_zero_epsilon_EV_scheme"],
      outputSymbols:["finite_contact_raw10_Q5_EOM_component"]},
    {id:"finite_contact_remainder_addback_once_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"H_C^p=b_v-L_\\Omega/2+1/4,\\quad H_C^m=b_0-L_\\Omega,\\quad A_C=H_C+Add_C",
      inputSymbols:["finite_contact_raw10_Q5_EOM_component","old_chiOmega_contact_field_slice"],
      outputSymbols:["separator_independent_contact_component_not_full_matching"]},
  ],[
    "One QED loop, leading QCD order, xi1, open-line NDR gamma5 and zero-epsilon raw27/EA/EB/mass EV definitions. Positive symbolic MS masses remain exact in bubble denominators; there is no physical quark pole or nucleon-mass substitution.",
    "All three e/u/d source-photon contact attachments and the calculated RI-prime external-field/MSbar-mass interface are included. Independent direct Euclidean full-minus-UV integration verifies the nontrivial finite residual and its required1/4 term.",
    "The finite Green-amplitude depends on external virtualities and is not a Wilson boundary. Nonexceptional off-shell Q5 projection retains an explicit EOM remainder; independently evaluated on-shell synthetic spinors test its EOM quotient.",
    "The generated contact mdE2 pole is retained before P4. An epsilon-lift changes the finite mdSRL term with opposite coefficient compensation; existing full-source finite EP insertions remain a separate symbolic tree-EV interface, never a second loop on a generated EV.",
    "Contact-source and massive-propagator Ward identities are checked. This subset is not separately gauge independent and does not close the full finite loop Ward or BRST identity; connected exchanges, proper quark-current triangles and on-shell LSZ/soft completion remain complementary classes.",
    "The contact slice cancels its own arbitrary separator, and the complementary old addback is exported without assigning its finite light remainder. Full finite charged EW, hadronic/nonpole/inelastic/transverse/field and GF/Vud/covariance inputs remain unassigned.",
    "Independent neutral W/B, source W-only/high-scale B0 with induced low eB and separate Rb/Cs, and beta W/B/B0/NEW coordinates are not numerically merged. No physical rate, signal, limit, certificate or radius is inferred.",
  ]);
finitePartonicContact.units=[
  {symbol:"finite_contact_form_factors",unit:"1",quantity:"partonic_contact_response_per_a_CD",dimensionSignature:"1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
  {symbol:"m_P_lambda_Omega_muR",unit:"GeV",quantity:"declared_matching_mass_virtuality_and_regulator_scales",dimensionSignature:"energy"},
];
finitePartonicContact.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-contact-finite-result-v2-2026-10-27.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_left_contact_finite_receipt_v2.json"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-contact-finite-intake-2026-10-27.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-contact-finite-result-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_contact_finite_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_contact_finite_run_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_left_contact_finite_receipt_v1.json"},
];
finitePartonicContact.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_left_contact_finite_v1.py","scripts/research/electron_neutron_beta_left_contact_finite_run_v1.py"];

const finitePartonicTriangles = make("electron.neutron_beta.finite_partonic_completeD_triangle_complement",
  "Finite massive completeD exchange and proper-current triangles",
  "Independent massive electron-up/down exchanges and the proper quark EM-EM-W vertex retain both local raw27/Q5 and extra finite off-shell tensors, paired once with the archived addback.",
  "diagnostic","model",[
    {id:"finite_completeD_shifted_triangle_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"A_{tri}=\\int_{x+y\\leq1}dxdy\\,[K(4)\\ln(\\mu_R^2/\\Delta)/2-N_0(4)/\\Delta]-2\\partial_d\\int dxdy\\,K(d)/2|_4",
      inputSymbols:["completeD_actual_ordered_triangle_numerators","positive_MS_masses_nonexceptional_momenta","open_NDR_zero_epsilon_EV_scheme"],
      outputSymbols:["finite_rank2_raw27_and_rank0_tensor_complement"]},
    {id:"finite_completeD_contact_complement_addback_once_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"A=H_C+H_{eu,ed,proper}+Add_{full}=(H_C+Add_C)+(H_{tri}+Add_{tri})",
      inputSymbols:["finite_contact_raw10_Q5_EOM_component","finite_rank2_raw27_and_rank0_tensor_complement","old_chiOmega_full_addback"],
      outputSymbols:["bounded_offshell_completeD_one_photon_diagram_inventory"]},
  ],[
    "One QED loop, leading QCD, xi1, open-line NDR gamma5, unchanged raw27/raw10/Q5/source and zero-epsilon EV definitions. Synthetic independent spacelike projectors and positive MS masses match the prior contact packet.",
    "Actual shifted triangle numerators determine the new finite light integrals. The rank-zero term contains extra momentum/mass structures and stays an explicit tensor; raw10/Q5 is not claimed complete for the full finite Green-amplitude.",
    "Original Euclidean propagator integrals, independent analytic parameter integration, exact and dense gamma contractions, source/propagator Ward and D-R+M+X controls qualify the bounded component. This gauge-fixed result is not separately gauge independent and does not establish full finite gauge or BRST closure.",
    "External fields and all three source contacts belong to the sealed contact parent and occur once. The complementary old addback is paired once; the full join does not append both contact and full addbacks.",
    "Generated EV epsilon-lift shifts have opposite coefficient compensation. The old full-source independent tree-EV interface remains separate; no second loop is applied to generated operators.",
    "Finite charged EW boundaries, on-shell LSZ/soft completion, hadronic matrix elements, nonpole/inelastic/transverse/current-field and GF/Vud/covariance inputs remain unassigned. This is not a Wilson boundary and cannot be inserted directly into neutron coefficients.",
    "Neutral independent real W/B at1TeV, source W-only/high-scale B0 with induced low eB and separate Rb/Cs, and beta W/B/B0/NEW benchmarks remain separate. No rate, limit, certificate or radius follows.",
  ]);
finitePartonicTriangles.units=[
  {symbol:"triangle_tensor_per_a_CD",unit:"GeV",quantity:"synthetic_offshell_partonic_amputated_tensor",dimensionSignature:"energy"},
  {symbol:"rank2_form_factors",unit:"1",quantity:"local_component_not_full_finite_basis",dimensionSignature:"1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
finitePartonicTriangles.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-complement-finite-result-2026-10-27.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_left_complement_finite_receipt_v1.json"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-complement-finite-intake-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_complement_finite_v3.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_complement_finite_run_v3.py"},
];
finitePartonicTriangles.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_left_complement_finite_v3.py","scripts/research/electron_neutron_beta_left_complement_finite_run_v3.py"];

const finiteLongitudinalContacts = make("electron.neutron_beta.finite_partonic_completeD_longitudinal_contact_class",
  "Finite covariant-gauge completeD contact and field class",
  "The actual finite xi derivative of all three source contacts and ordinary RI-prime fields is calculated in the massless covariant propagator, retaining endpoint-EOM and additional off-shell tensors.",
  "diagnostic","model",[
    {id:"finite_longitudinal_contact_class_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"D_{ab}^{\\xi}=\\frac{-i}{l^2+i0}[g_{ab}+(\\xi-1)\\frac{l_al_b}{l^2+i0}],\\quad A_C^\\xi=A_C^1+(\\xi-1)A_{C,L}",
      inputSymbols:["completeD_three_contacts","massless_covariant_photon","positive_MS_masses_spacelike_projectors","open_NDR_zero_epsilon_EV"],
      outputSymbols:["finite_contact_field_xi_derivative_tensor"]},
    {id:"finite_longitudinal_contact_endpoint_EOM_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"A_{C,L}^{vertex}=A_{\\mathrm{EOM},L},\\quad z_{RI,L}=\\tfrac12\\sum_f Q_f^2\\Sigma_{V,L}^{fin}",
      inputSymbols:["actual_longitudinal_contact_numerators","finite_massive_longitudinal_selfenergies"],
      outputSymbols:["allowed_offshell_EOM_and_field_gauge_response"]},
  ],[
    "One QED loop, leading QCD, metric+---, open-line NDR gamma5, unchanged raw27/raw10/Q5/source and zero-epsilon EV definitions. The positive MS masses and nonexceptional spacelike A/B states match the sealed xi1 packets.",
    "The massless covariant propagator defines the longitudinal prescription at lambda0. Contact and self-energy numerators are O(l²) in the soft region; actual small-ball integration checks O(delta²). No finite-photon-mass Ward identity or physical on-shell soft value is assumed.",
    "Actual shifted finite kernels and independent original-loop integrals include all three contacts and each ordinary charged-leg RI-prime response once. Extra rank-zero tensors and off-shell EOM remainders are retained, so Q5 is not a complete finite basis.",
    "Separate finite endpoint-EOM calculations, actual numerator/self-energy/source Ward identities, exact and dense gamma contractions and source/field inverse pairing test this class. Off-shell xi dependence is allowed and nonzero; this is not a Wilson boundary or a physical on-shell prediction.",
    "Only a contact-complete longitudinal class is executed. Longitudinal exchange/proper-current tensors, one-loop radiative source five-point and full finite BRST closure remain unexecuted. The full sealed inventory is recovered at xi1; partial increments at other xi are not a complete general-gauge amplitude.",
    "Contact/field subtraction pairs cancel their own separator. The missing longitudinal complement is not supplied by full-source UV-pole gauge cancellation. Generated EV shifts require opposite source compensation; independent tree-EV interfaces do not receive a second loop.",
    "Finite EW, physical LSZ/soft, hadron/nonpole/inelastic/transverse/current-field and GF/Vud/covariance inputs remain unassigned. No direct neutron-spectrum insertion or neutral/AV18 coefficient transfer; W/B/B0/NEW and source Rb/Cs assumptions remain separate. No rate, limit, certification or radius follows.",
  ]);
finiteLongitudinalContacts.units=[
  {symbol:"finite_contact_field_xi_derivative_tensor",unit:"GeV",quantity:"off_shell_partonic_tensor_per_a_CD",dimensionSignature:"energy"},
  {symbol:"xi_SigmaV_SigmaS_zRI",unit:"1",quantity:"gauge_parameter_and_finite_field_form_factors",dimensionSignature:"1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
finiteLongitudinalContacts.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-longitudinal-contact-result-2026-10-27.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_left_longitudinal_contact_receipt_v1.json"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-longitudinal-contact-intake-2026-10-27.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_longitudinal_contact_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_longitudinal_contact_run_v1.py"},
];
finiteLongitudinalContacts.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_left_longitudinal_contact_v1.py","scripts/research/electron_neutron_beta_left_longitudinal_contact_run_v1.py"];

const finiteLongitudinalTriangles = make("electron.neutron_beta.finite_partonic_completeD_longitudinal_triangles",
  "Finite longitudinal completeD triangles and general-xi inventory",
  "Actual finite electron-up/down and proper-current longitudinal triangles retain rank-four Laurent, rank-two and rank-zero tensors, then join the sealed contact/field slope once.",
  "diagnostic","model",[
    {id:"finite_longitudinal_completeD_triangle_operator_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"A_{tri,L}=\\int dxdy\\,z[K_4(4)\\ln(\\mu_R^2/\\Delta)/4-K_2(4)/(2\\Delta)+N_0(4)/\\Delta^2]-2\\partial_d\\int dxdy\\,zK_4(d)/4|_4",
      inputSymbols:["actual_ordered_longitudinal_triangles","positive_MS_mass_spacelike_AB_states","massless_covariant_photon_NDR_EV_scheme"],
      outputSymbols:["finite_longitudinal_rank4_rank2_rank0_tensors"]},
    {id:"finite_general_xi_completeD_inventory_join_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"A_{\\xi}=A_{\\xi=1}^{sealed}+(\\xi-1)(A_{C,field,L}^{sealed}+A_{tri,L}^{new})",
      inputSymbols:["sealed_xi1_completeD_inventory","sealed_contact_field_xi_derivative","finite_longitudinal_rank4_rank2_rank0_tensors"],
      outputSymbols:["allowed_offshell_completeD_general_xi_response"]},
  ],[
    "One QED loop, leading QCD, fixed positive-MS-mass nonexceptional spacelike A/B states, massless covariant photon, open-line NDR gamma5 and unchanged raw27/raw10/Q5/source and zero-epsilon EV definitions.",
    "Actual shifted numerators determine all new finite terms. Exact d-dimensional rank-four contractions precede the Laurent/P4 operation; full rank-two/rank-zero momentum and mass tensors and off-shell EOM remainders are retained. Q5 is not a complete finite tensor basis.",
    "Independent original-loop and analytic radial-parameter integrations, direct and polynomial gamma numerators, sphere/integer contractions and correctly signed endpoint/propagator/source Ward products test this diagnostic operator. Finite terms are not inferred from UV or gauge cancellation.",
    "New triangles contain no contacts or external fields. Add the sealed contact/field slope once, with separately paired subtraction slices and exact xi1 recovery. Allowed off-shell xi dependence is calculated rather than forced to vanish.",
    "The one-photon off-shell diagram inventory does not execute the subsequent one-loop radiative source-photon five-point or full finite BRST closure. These remain unassigned, as do physical EW/on-shell LSZ/soft/hadronic/nonpole/inelastic/transverse/current-field and GF/Vud/covariance inputs.",
    "This is not a Wilson boundary or a direct neutron-spectrum coefficient. Neutral independent W/B at1TeV, source W-only/high-scale B0 with induced low eB and separate Rb/Cs, and beta W/B/B0/NEW coordinates stay separate. No rate, limit, certification or radius follows.",
  ]);
finiteLongitudinalTriangles.units=[
  {symbol:"finite_longitudinal_rank4_rank2_rank0_tensors",unit:"GeV",quantity:"synthetic_offshell_partonic_response_per_a_CD",dimensionSignature:"energy"},
  {symbol:"xi",unit:"1",quantity:"covariant_gauge_parameter",dimensionSignature:"1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
finiteLongitudinalTriangles.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-longitudinal-triangles-result-2026-10-28.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_left_longitudinal_triangles_receipt_v1.json"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-left-longitudinal-triangles-intake-2026-10-28.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_longitudinal_triangles_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_left_longitudinal_triangles_run_v1.py"},
];
finiteLongitudinalTriangles.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_left_longitudinal_triangles_v1.py","scripts/research/electron_neutron_beta_left_longitudinal_triangles_run_v1.py"];

const radiativeContactCurrent = make("electron.neutron_beta.radiative_source_contact_proper_current",
  "Finite radiative source-contact background current and Ward comparison",
  "All current components of the one-loop virtual-source-contact sector are evaluated before an independent charge-weighted shifted four-point comparison, with transverse tensors and exact d-dimensional local counterterms retained.",
  "diagnostic","model",[
    {id:"finite_radiative_source_contact_current_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{C,5}^{\\alpha}=V_g^{\\alpha}+(\\xi-1)V_L^{\\alpha},\\quad V^\\alpha=V_\\parallel^\\alpha+V_\\perp^\\alpha",
      inputSymbols:["completeD_virtual_source_contact_sector","nonexceptional_spacelike_background_momentum","positive_MS_masses_open_NDR_EV_scheme"],
      outputSymbols:["finite_uncontracted_radiative_proper_current_and_transverse_tensor"]},
    {id:"independent_functional_Ward_comparison_contact_sector_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha V_{C,5}^\\alpha=\\sum_f t_fQ_f[\\Gamma_{C,4}(p)-\\Gamma_{C,4}(p_f+t_fk)]",
      inputSymbols:["finite_uncontracted_radiative_proper_current_and_transverse_tensor","independently_evaluated_shifted_contact_bubbles"],
      outputSymbols:["bounded_background_Ward_comparison_not_full_BRST"]},
  ],[
    "One virtual QED loop, leading QCD, the sealed completeD action/signs, open-line NDR gamma5 and zero-epsilon raw27/EA/EB/P4/source conventions. Positive MS masses and nonexceptional off-shell A/B states include an explicitly outgoing spacelike background current momentum.",
    "The background current is inserted on all three internal charged segments of the virtual-source-contact sector. It is computed as an uncontracted five-point tensor before the independent four-point Ward RHS; transverse and off-shell EOM terms are retained. A Ward identity does not supply transverse radiation.",
    "Independent exact d/local counterterms, direct polynomial gamma contractions, parameter and original-loop integrations, oriented incoming-down shifts, finite schemes and subtraction/scale checks qualify the bounded class. The zero four-dimensional projected down-longitudinal UV reference retains its d/EV Laurent information.",
    "This is a proper background-current class on open charged legs with amputated external legs, not an on-shell radiation amplitude. Gauging exchange/proper loops, source-background dressing, reducible external-leg emission and full tree-radiation field/input conversions remain complementary. The separately transverse source/background closed vacuum-polarization dressing is photon-reducible here and also unexecuted. Full quantum BRST closure and physical matching are unexecuted.",
    "A single covariant derivative supplies no background-times-quantum two-photon source seagull. No additional RI field factor is applied to an already one-loop class; full tree radiative conversion belongs to its named complement. Counterterms and source/field conventions occur once.",
    "Finite EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field and GF/Vud/covariance inputs remain unassigned. This is not a neutron or pp coefficient, physical rate, signal, limit, certification or radius. Neutral W/B, source W-only/B0 with separate Rb/Cs and beta W/B/B0/NEW remain separate.",
    "Atomic E1 is an independent electromagnetic benchmark; its transition dipole is not a magnetic moment, permanent EDM or Warsaw coefficient. Normalization checks and graph proximity do not establish common microscopic origin or a geometric parent action.",
  ]);
radiativeContactCurrent.units=[
  {symbol:"finite_proper_current_per_aeCD",unit:"1",quantity:"off_shell_partonic_five_point_tensor",dimensionSignature:"1"},
  {symbol:"k_contracted_current_per_aeCD",unit:"GeV",quantity:"functional_Ward_four_point_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeContactCurrent.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-contact-current-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_contact_current_receipt_v1.json"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-contact-current-intake-2026-11-04.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_contact_current_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_contact_current_run_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_contact_current_qualify_v2.py"},
];
radiativeContactCurrent.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_contact_current_v1.py","scripts/research/electron_neutron_beta_radiative_contact_current_qualify_v2.py"];

const radiativeElectronUpExchange = make("electron.neutron_beta.radiative_electron_up_exchange",
  "Action-ordered finite radiative electron-up exchange proper currents",
  "Three actual background-current seeds on the internal electron, internal up and source-background contact are integrated with transverse tensors before an independent shifted four-point Ward comparison.",
  "diagnostic","model",[
    {id:"actual_eu_radiative_three_seed_current_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{eu,5}^{\\alpha}=V_E^{\\alpha}+V_U^{\\alpha}+V_S^{\\alpha},\\quad V=V_g+(\\xi-1)V_L",
      inputSymbols:["action_ordered_eu_exchange_and_source_background_seeds","positive_MS_mass_spacelike_AB_states","massless_covariant_photon_open_NDR_EV_scheme"],
      outputSymbols:["finite_eu_uncontracted_current_and_transverse_EOM_tensors"]},
    {id:"independent_shifted_eu_background_Ward_comparison_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha V_{eu,5}^{\\alpha}=Q_d F_d-Q_e F_e-Q_u F_u,\\quad F_d=F(p_d-k),\\ F_{e,u}=F(p_{e,u}+k)",
      inputSymbols:["finite_eu_uncontracted_current_and_transverse_EOM_tensors","independently_integrated_generic_shifted_eu_fourpoint_functions"],
      outputSymbols:["bounded_eu_proper_background_Ward_comparison_not_connected_BRST"]},
  ],[
    "One virtual QED loop, leading QCD, completeD action, open-line NDR gamma5 and exact d=4-2epsilon local moments before P4. Positive MS masses, off-shell A/B states, outgoing spacelike k, unchanged EA/EB/source and fixed-reference RI conventions. The dimensionless current strips a*e*CD, with CD unassigned GeV^-3.",
    "E and U use action-ordered E0 gamma^alpha E1 and U0 gamma^alpha U1; S is the explicit source-background contact dressing of the same virtual e-u exchange. Its source momenta are D(q+l) and D(q-k+l). One covariant derivative supplies no background-times-quantum two-photon source seagull.",
    "All four current components, finite momentum/mass/EOM and transverse matrices are independently integrated before the shifted four-point RHS. Exact rank4/rank6 Clifford moments, integer d6, direct gamma/polynomial, full-photon parameter and original unshifted-loop integrations, separate direct S3 cubature, soft/scale/separator and common EV/source controls bound the diagnostic claim.",
    "Reversing the current-adjacent propagator order can preserve the Ward contraction while changing the transverse current. Parent source-contact seals remain immutable; an explicit endpoint/crossing/state and transverse compatibility map is unexecuted before a common finite six-seed assembly. No parent transverse numerical tensor is imported here.",
    "The new proper e-u background identity closes with its own source-background seed; no sealed quantum-source-contact join is required. Remaining e-d/proper six seeds, all18 reducible external placements, self-energy/field/input/tree-radiation conversions and the separately transverse photon-reducible closed vacuum-polarization sector remain open. Full quantum BRST and connected radiative closure are unexecuted.",
    "No extra RI factor or second EV loop is applied to an already one-loop current. Physical EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance inputs remain unassigned. No rate, signal, limit, certification or radius follows.",
    "Neutral independent W/B at1TeV, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, beta W/B/B0/NEW and Atomic E1 are separate benchmarks. Graph proximity and a shared symbol do not transport a coefficient, neutron/pp response or microscopic/geometric origin.",
  ]);
radiativeElectronUpExchange.units=[
  {symbol:"eu_current_per_aeCD",unit:"1",quantity:"off_shell_partonic_proper_five_point_tensor",dimensionSignature:"1"},
  {symbol:"eu_current_contraction_per_aeCD",unit:"GeV",quantity:"shifted_four_point_Ward_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeElectronUpExchange.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-eu-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-eu-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_eu_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_eu_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_eu_run_v1.py"},
];
radiativeElectronUpExchange.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_eu_v1.py","scripts/research/electron_neutron_beta_radiative_eu_run_v1.py"];

const radiativeContactOrderMap = make("electron.neutron_beta.radiative_contact_action_order_compatibility",
  "Endpoint/state map, finite transverse contact correction and six-seed proper subset",
  "An explicit two-endpoint map and independently integrated UV-finite transverse commutator recompute the source-contact class in the action's outgoing-photon routing before combining it once with the sealed e-u class.",
  "diagnostic","model",[
    {id:"radiative_contact_endpoint_and_state_map_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{C,act}(p_0,p_1)=V_{C,parent}(p_1,p_0)=V_{C,parent}(p_0,p_1)+\\Delta V_C",
      inputSymbols:["sealed_parent_contact_operator_and_scalar_moment_payload","explicit_endpoint_external_state_map","same_NDR_EV_MS_RI_source_conventions"],
      outputSymbols:["corrected_action_ordered_contact_current_and_transverse_correction"]},
    {id:"radiative_contact_exact_transverse_commutator_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta^\\alpha=N_0\\gamma^\\alpha\\slashed{k}-\\slashed{k}\\gamma^\\alpha N_0,\\quad k_\\alpha\\Delta^\\alpha=0",
      inputSymbols:["action_derived_open_line_momentum_arrows","off_shell_positive_mass_spacelike_AB_states"],
      outputSymbols:["UV_finite_nonzero_transverse_contact_correction_no_new_pole"]},
    {id:"common_corrected_contact_eu_six_seed_background_Ward_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"V_{subset}=V_{C,act}+V_{eu},\\quad k_\\alpha V_{subset}^\\alpha=Q_d\\Gamma_{4,d}-Q_e\\Gamma_{4,e}-Q_u\\Gamma_{4,u}",
      inputSymbols:["corrected_action_ordered_contact_current_and_transverse_correction","sealed_action_ordered_eu_three_seed_current","independent_shifted_fourpoint_subset"],
      outputSymbols:["qualified_six_seed_proper_background_subset_not_full_connected_BRST"]},
  ],[
    "Question: which ordered current is evaluated at which external state? Photon exp(+ik.x) gives pd=pu+pe+pnu+k. Open spinor order is [ubar_u,d] tensor [ubar_e,v_nu]. The map performs no fermion crossing, spinor transpose, charge/source/Hermitian conjugation or on-shell EOM reduction.",
    "With t_e=t_u=+1,t_d=-1, evaluate the parent family at p0,parent=pf+t_f*k and k_parent=-k; its physical charged external endpoint is p1,parent=pf and its physical neutrino is the desired pd-pu-pe-k. Endpoints exchange scalar moments Mij to Mji without shifting the massless photon or loop origin. The retained operator/moment payload is required; one numerical current array alone cannot supply the map.",
    "Unchanged-label sealed parent A/B tensors are not the action-routed A/B tensors. A new corrected contact class is independently recomputed and retains the nonzero UV-finite transverse commutator correction. All parent receipts, failures and original arrays remain immutable comparison evidence, not extra diagrams.",
    "The correction is exactly transverse before integration, degree1/3 for g/L and UV finite in the positive-mass off-shell domain. Exact d raw27 poles, finite Laurent and chiOmega terms and common EA/EB/source lifts remain unchanged. Full finite momentum/mass/EOM matrices are retained; no extra RI-on-loop or generated-EV second loop is inserted.",
    "Fresh action simplex40/72, endpoint-exchanged sealed moment payload, direct off-grid gamma chains, integer d6 and independent original corrected/correction integrations qualify the full transverse map at both frozen A/B states, g/L, xi0/1/2. Ward agreement alone does not identify the transverse current.",
    "Only corrected contact e/u/d plus sealed e-u E/U/S enter the common six-seed proper subset, each once. Old contact arrays contribute zero additional seeds; current counterterm/helper factors occur once. Remaining e-d/proper6, external18, self-energy/field/input/tree-radiation and closed vacuum-polarization sectors remain open. Full connected and quantum BRST closure is unexecuted.",
    "Algebraic endpoint/Clifford identities, numerical A/B tests and the conditional same-action/state/scheme six-seed model are distinct from physical validation. EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance matching is unassigned; no neutron/pp observable, rate, signal, limit, certificate or radius follows.",
    "Beta W/B/B0 and NEW coordinates, neutral independent real W/B at1TeV, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, and Atomic E1 remain separate. Reflection is a locator and no nuclear/neutral coefficient or microscopic/geometric origin is inferred.",
  ]);
radiativeContactOrderMap.units=[
  {symbol:"corrected_contact_current_per_aeCD",unit:"1",quantity:"off_shell_partonic_current_and_transverse_correction",dimensionSignature:"1"},
  {symbol:"common_Ward_tensor_per_aeCD",unit:"GeV",quantity:"shifted_fourpoint_functional_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeContactOrderMap.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-contact-order-map-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-contact-order-map-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_contact_order_map_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_contact_order_map_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_contact_order_map_run_v1.py"},
];
radiativeContactOrderMap.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_contact_order_map_v1.py","scripts/research/electron_neutron_beta_radiative_contact_order_map_run_v1.py"];

const radiativeElectronDownExchange = make("electron.neutron_beta.radiative_electron_down_exchange",
  "Action-derived radiative electron-down proper exchange currents",
  "The outgoing-electron, incoming-d and source-background attachments of the same e-d virtual exchange are integrated as full tensors before an independent shifted e-d fourpoint Ward comparison.",
  "diagnostic","model",[
    {id:"action_derived_ed_three_seed_current_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{ed,5}^\\alpha=V_E^\\alpha+V_D^\\alpha+V_S^\\alpha,\\quad V=V_g+(\\xi-1)V_L",
      inputSymbols:["independently_derived_incoming_d_action_routing","positive_MS_mass_spacelike_AB_states","massless_covariant_photon_NDR_EV_source_conventions"],
      outputSymbols:["finite_ed_uncontracted_current_and_transverse_EOM_tensors"]},
    {id:"incoming_d_action_order_ed_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"D_0=\\slashed{p_d+\\ell}+m_d,\\quad D_1=\\slashed{p_d-k+\\ell}+m_d,\\quad h_\\mu D_1\\gamma^\\alpha D_0\\gamma_a",
      inputSymbols:["outgoing_photon_phase_exp_plus_ikx","incoming_d_external_adjacent_propagator"],
      outputSymbols:["independently_derived_incoming_d_action_routing"]},
    {id:"independent_ed_shifted_fourpoint_background_Ward_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha V_{ed,5}^\\alpha=Q_d F_d-Q_e F_e-Q_u F_u,\\quad F_d=F_{ed}(p_d-k),\\quad F_{e,u}=F_{ed}(p_{e,u}+k)",
      inputSymbols:["finite_ed_uncontracted_current_and_transverse_EOM_tensors","independently_integrated_shifted_ed_fourpoint_functions"],
      outputSymbols:["bounded_ed_proper_background_Ward_class_not_connected_BRST"]},
  ],[
    "Question: which attachments and incoming-d order follow from the completeD action? Photon exp(+ik.x) gives pd=pu+pe+pnu+k; open spinor order [ubar_u,d] tensor [ubar_e,v_nu]. No fermion crossing, transpose, conjugation or on-shell EOM is used to relabel an e-u tensor.",
    "The virtual photon l flows from ordinary electron to ordinary incoming d, giving both internal momenta +l. The external-adjacent D0 and source-adjacent D1=pd-k+l give the incoming chain h D1 gamma^alpha D0 gamma_a. Electron chain is gamma_b E0 gamma^alpha E1 with E1=pe+k+l. Derivative sources are D(q+l) for E and D(q-k+l) for D, q=pd-pu.",
    "Exactly three proper seeds: E weight-1/3, D weight-1/9, S source-background weight+1/3, CF=Qe*Qd=+1/3 and cS=-Qe=1. The source-background dressing is required; one covariant derivative has no background-times-quantum seagull. Neutral Abelian photons and Dirac minimal coupling supply no additional elementary attachment.",
    "Same positive-MS-mass spacelike A/B states, outgoing k, muR2GeV, open-line NDR gamma5, raw27/EA/EB/P4/Q5, fixed-reference RI and held MS source conventions; one virtual QED loop, leading QCD. Exact d rank4/rank6 words, integer d6 and finite Laurent/EV terms precede P4. No extra RI-on-loop, generated-EV second loop, old contact/addback or external field is inserted.",
    "Fresh full current tensors are integrated before independent generic-momentum shifted e-d fourpoints. Parameter40/72 and independent unshifted-loop/S3/direct-angle controls retain all transverse/mass/EOM data. Wrong incoming D0 gamma D1 can preserve the Ward contraction while changing the transverse matrix; wrong pd+k state and missing S are rejected separately.",
    "Only this e-d E/D/S class is calculated here. Corrected-contact/e-u six seeds remain counted once in their separately sealed common subset; no parent current is reassembled or duplicated. The inventory has9classwise contributions/12, not a newly qualified nine-seed assembly. Proper-quark3, external18, self-energy/input/tree-radiation and closed vacuum-polarization remain open; full connected/quantum BRST is unexecuted.",
    "Algebraic phase/Clifford identities, deterministic numerical A/B tests, conditional same-action/state/scheme current class and physical validation are distinct. EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance inputs remain unassigned. No neutron/pp observable, rate, signal, limit, certificate or radius follows.",
    "Beta W/B/B0 and NEW, neutral independent real W/B at1TeV, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, and Atomic E1 remain separate; no numerical coefficient or microscopic/geometric origin is transferred. Reflection is a locator, not a calculation or source authentication.",
  ]);
radiativeElectronDownExchange.units=[
  {symbol:"ed_current_per_aeCD",unit:"1",quantity:"off_shell_partonic_proper_five_point_tensor",dimensionSignature:"1"},
  {symbol:"ed_contraction_per_aeCD",unit:"GeV",quantity:"shifted_fourpoint_Ward_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeElectronDownExchange.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-ed-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-ed-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_ed_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_ed_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_ed_run_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_ed_run_v2.py"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-ed-resource-qualification-v2-2026-11-04.md"},
];
radiativeElectronDownExchange.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_ed_v1.py","scripts/research/electron_neutron_beta_radiative_ed_run_v2.py"];
radiativeElectronDownExchange.equationFamilies=["electron_neutron_beta_radiative_ed_v1"];
radiativeElectronDownExchange.hintKeys.equationFamilies=["electron_neutron_beta_radiative_ed_v1"];
radiativeElectronDownExchange.hintKeys.unitSignatures=["1","GeV","GeV^-3"];

const radiativeProperQuarkCurrent = make("electron.neutron_beta.radiative_proper_quark_current",
  "Proper-quark U/D/source currents with source-only UV and finite transverse insertions",
  "Action-derived outgoing-u, incoming-d and source-background attachments complete the classwise proper-quark inventory while retaining nonzero UV-finite U/D tensors and leaving the common12 combination open.",
  "diagnostic","model",[
    {id:"proper_quark_action_ordered_background_currents_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{Q,5}^{\\alpha}=V_U^{\\alpha}+V_D^{\\alpha}+V_S^{\\alpha},\\quad U_0=\\slashed{p_u-\\ell}+m_u,\\quad D_0=\\slashed{p_d-\\ell}+m_d",
      inputSymbols:["proper_quark_incoming_outgoing_action_endpoints","loop_independent_source_D_q_minus_k","positive_mass_spacelike_AB_NDR_EV_source_state"],
      outputSymbols:["finite_uncontracted_proper_quark_current_transverse_EOM_tensors"]},
    {id:"proper_quark_source_only_UV_not_zero_insertions_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\operatorname{Pole}V_U=\\operatorname{Pole}V_D=0,\\quad\\operatorname{Pole}V_Q=\\operatorname{Pole}V_S,\\quad V_{U,D}^{fin}\\ne0",
      inputSymbols:["actual_loop_degrees_3_5_below_log_ranks_4_6","independently_derived_source_dimensional_words"],
      outputSymbols:["source_only_current_counterterm_with_nonzero_finite_insertions"]},
    {id:"proper_quark_independent_shifted_fourpoint_Ward_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha V_{Q,5}^{\\alpha}=Q_d F_d-Q_u F_u-Q_e F_e,\\quad F_e=F_Q(p_d,p_u,p_e+k)",
      inputSymbols:["finite_uncontracted_proper_quark_current_transverse_EOM_tensors","fresh_shifted_proper_quark_fourpoint_functions"],
      outputSymbols:["proper_quark_background_Ward_class_not_common12_connected_BRST"]},
  ],[
    "Question: which attachments follow from the proper quark-vertex action? Photon exp(+ik.x), pd=pu+pe+pnu+k, open [ubar_u,d] tensor [ubar_e,v_nu]. Virtual l is emitted by incoming d and absorbed by outgoing u, so both internal quarks carry -l. No crossing, transpose, conjugation or EOM relabels another class's order.",
    "External-adjacent U0=pu-l,D0=pd-l and source-adjacent U1=pu+k-l,D1=pd-k-l give gamma_a U0 gamma^alpha U1 h D0 gamma_b and gamma_a U0 h D1 gamma^alpha D0 gamma_b. Both have loop-independent source D(q-k); S has quark transfer q, lepton q-k and source-background photon k. There is no internal electron or source D(q+l).",
    "Exactly three proper seeds: U weight-4/27,D weight+2/27,S weight-2/9,CF=QuQd=-2/9,cS=-Qe=1. One derivative supplies no background-times-quantum seagull; neutral Abelian photons and Dirac minimal coupling add no elementary attachment. External emissions belong to external18.",
    "U/D have actual numerator degrees3/5 below logarithmic ranks4/6 and exact zero d poles/Laurent/UV helpers, while their full finite transverse/mass/EOM currents are nonzero. S alone has logarithmic rank2/4 UV; exact d words, integer d6 and dense moments precede P4. A zero pole is not a zero amplitude.",
    "Same frozen A/B positive-MS-mass spacelike state, massless covariant photon, xi0/1/2, open NDR gamma5, raw27/EA/EB/P4/Q5/MS/fixed-reference RI and held source order. No extra RI-on-loop, generated-EV second loop or parent current/field/addback. Source counterterm/helper once, U/D UV rows explicitly zero.",
    "Actual uncontracted currents precede fresh shifted proper fourpoints and their Ward comparison. Independent parameter/original-loop/direct-angle, source-conservation, wrong-order transverse and source-omission falsifiers qualify the bounded class. Pre-import environment and active-pool assertions authenticate one-thread numerical resources before/after.",
    "All12 proper contributions are qualified classwise; the complete12-proper combination is UNEXECUTED and distinct from this three-seed packet. Prior corrected-contact/e-u6 and e-d3 remain counted once without extra arrays. External18, gauged self energies, field/mass/charge/input/tree radiation, closed vacuum polarization and full connected/quantum BRST remain open.",
    "Algebraic identities, deterministic A/B numerical tests and conditional same-action/state/scheme class are distinct from physical validation. EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance maps are unassigned; no neutron/pp observable, rate, signal, limit, certificate, radius or microscopic origin follows.",
    "Beta W/B/B0/NEW, neutral independent real high-scale W/B, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, and Atomic E1 remain separate. The interrupted unqualified e-d attempt and all parent seals stay unchanged. Reflection is a locator, not calculation/source authentication or a cross-benchmark coefficient map.",
  ]);
radiativeProperQuarkCurrent.units=[
  {symbol:"proper_quark_current_per_aeCD",unit:"1",quantity:"off_shell_partonic_proper_current_and_transverse_tensor",dimensionSignature:"1"},
  {symbol:"proper_quark_contraction_per_aeCD",unit:"GeV",quantity:"shifted_fourpoint_functional_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeProperQuarkCurrent.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-quark-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-quark-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_quark_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_quark_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_quark_run_v1.py"},
];
radiativeProperQuarkCurrent.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_quark_v1.py","scripts/research/electron_neutron_beta_radiative_quark_run_v1.py"];
radiativeProperQuarkCurrent.equationFamilies=["electron_neutron_beta_radiative_quark_v1"];
radiativeProperQuarkCurrent.hintKeys.equationFamilies=["electron_neutron_beta_radiative_quark_v1"];
radiativeProperQuarkCurrent.hintKeys.unitSignatures=["1","GeV","GeV^-3"];

const radiativeFullProperSubset = make("electron.neutron_beta.radiative_full_proper_subset",
  "Authenticated twelve-current amputated proper radiative subset",
  "The corrected contacts and three exchange classes are joined once as full tensors and compared with freshly integrated six-sector shifted fourpoints and an independently gauged local UV pole.",
  "diagnostic","model",[
    {id:"authenticated_full12_proper_current_sum_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{12}^{\\alpha}=\\sum_{f=e,u,d}V_{C_f,act}^{\\alpha}+\\sum_{z=E,U,S}V_{eu,z}^{\\alpha}+\\sum_{z=E,D,S}V_{ed,z}^{\\alpha}+\\sum_{z=U,D,S}V_{Q,z}^{\\alpha}",
      inputSymbols:["authenticated_corrected_contacts_EU_ED_Q_full_tensors","common_positive_mass_spacelike_AB_NDR_EV_source_state"],
      outputSymbols:["full12_uncontracted_transverse_EOM_proper_current"]},
    {id:"fresh_six_sector_full12_proper_Ward_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha V_{12}^{\\alpha}=Q_d\\Gamma_4(p_d-k)-Q_u\\Gamma_4(p_u+k)-Q_e\\Gamma_4(p_e+k),\\quad\\Gamma_4=\\sum_{s=1}^{6}\\Gamma_{4,s}",
      inputSymbols:["full12_uncontracted_transverse_EOM_proper_current","new_independent_six_sector_shifted_fourpoints"],
      outputSymbols:["diagnostic_full12_amputated_proper_Ward_comparison"]},
    {id:"full12_independent_local_action_pole_gauging_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\operatorname{Pole}_{d=4}V_{12}^{\\alpha}=-\\sum_f Q_f\\partial_{p_{f,\\alpha}}\\operatorname{Pole}_{d=4}\\Gamma_{4,action},\\quad V(\\xi)=V_g+(\\xi-1)V_L",
      inputSymbols:["twelve_actual_dimensional_poles_Laurent_EV_helpers","independently_recontracted_action_fourpoint_UV"],
      outputSymbols:["common_pole_source_scale_separator_consistency_without_connected_closure"]},
  ],[
    "Question: can twelve qualified proper attachments be joined once in one action/state/source coordinate? The new full12 diagnostic assembly is executed; historical parent packets retain their packet-specific earlier open-gate statements. Photon exp(+ik.x), pd=pu+pe+pnu+k, open [ubar_u,d] tensor [ubar_e,v_nu], upper alpha and common gamma frame are authenticated before addition.",
    "Exactly C_e,C_u,C_d,EU_E,EU_U,EU_S,ED_E,ED_D,ED_S,Q_U,Q_D,Q_S enter once. Only action-order corrected contacts enter; old unchanged-label contact arrays have zero accepted multiplicity. Parent common6 totals are not extra diagrams. Current Laurent terms and actual counterterms/helpers occur once; no field/input/RI-on-loop or generated-EV second loop is added.",
    "Four parent main/numeric/operator identities and recursive ancestry, canonical module paths, states, charges, tensor order, rank/Laurent reconstruction and all90 parent checks precede summation. Every accepted full finite mass/EOM/transverse matrix is retained, including nonzero UV-finite Q_U/Q_D and their exact zero UV rows.",
    "A new independently authored six-sector fourpoint operator supplies all shifted pd-k,pu+k,pe+k functions at common muR2/4GeV. No stored parent Ward residuals supply the comparison. Independently recontracted action UV is gauged after calculation; d4 residue equality never replaces distinct d-dependent Gaussian/Laurent/auxiliary continuations.",
    "Same frozen A/B positive-MS-mass spacelike state, massless g+(xi-1)L photon, xi0/1/2, open NDR gamma5, raw27/EA/EB/P4/Q5, fixed-reference RI and held MS source. Off-shell xi dependence is retained. Fresh logarithmic primitives, Omega .03/.08/.2 joins, common7-operator inverse-transpose source compensation and pre-import/active-pool one-thread snapshots are checked.",
    "Sum of authenticated original parent integrals at the same probes/subtraction is checked; no new full12 original-loop integration is claimed. Omit/duplicate every seed, wrong incoming pd+k, source-background omissions and wrong-order transverse replacements falsify different errors. Some wrong orders pass contraction while changing full tensors; multiplicity and full-matrix tests remain necessary.",
    "Only the full12 amputated proper subset is qualified. External18, gauged self energies, field/mass/charge/input/tree radiation, separately transverse closed vacuum polarization and full connected/quantum BRST remain open. Algebraic identities, deterministic numerical A/B checks and the conditional model are distinct from physical validation.",
    "EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance matching remains unassigned; no neutron/pp observable, rate, signal, limit, certificate, radius or microscopic/geometric origin follows. Beta W/B/B0/NEW, neutral independent real high-scale W/B, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, and Atomic E1 remain separate. Reflection is a read-only locator, not calculation or source authentication.",
  ]);
radiativeFullProperSubset.units=[
  {symbol:"full12_current_per_aeCD",unit:"1",quantity:"off_shell_amputated_proper_current_and_transverse_tensor",dimensionSignature:"1"},
  {symbol:"full12_Ward_tensor_per_aeCD",unit:"GeV",quantity:"fresh_six_sector_shifted_fourpoint_tensor",dimensionSignature:"energy"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeFullProperSubset.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-proper12-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-proper12-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_proper12_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_proper12_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_proper12_run_v1.py"},
];
radiativeFullProperSubset.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_proper12_v1.py","scripts/research/electron_neutron_beta_radiative_proper12_run_v1.py"];
radiativeFullProperSubset.equationFamilies=["electron_neutron_beta_radiative_proper12_v1"];
radiativeFullProperSubset.hintKeys.equationFamilies=["electron_neutron_beta_radiative_proper12_v1"];
radiativeFullProperSubset.hintKeys.unitSignatures=["1","GeV","GeV^-3"];

const radiativeExternalEmissionSubset = make("electron.neutron_beta.radiative_external_emission_subset",
  "Eighteen external emissions and the explicit off-shell kernel30 EOM identity",
  "Action-ordered external photon/propagator factors multiply freshly evaluated shifted six-sector kernels; their proper12 join retains inverse-external-propagator remainders and uncomputed self-energy/input complements.",
  "diagnostic","model",[
    {id:"external18_action_ordered_kernel_attachments_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{s,e}=Q_e(1\\otimes\\gamma^\\alpha S_e)\\Gamma_{s,e},\\quad V_{s,u}=Q_u(\\gamma^\\alpha S_u\\otimes1)\\Gamma_{s,u},\\quad V_{s,d}=Q_d\\Gamma_{s,d}(S_d\\gamma^\\alpha\\otimes1)",
      inputSymbols:["six_fresh_shifted_nonradiative_kernels","action_derived_external_phases_charges_propagator_order"],
      outputSymbols:["eighteen_full_external_current_transverse_EOM_tensors"]},
    {id:"external18_offshell_inverse_propagator_identity_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\slashed{k}S(p+k)=1-D(p)S(p+k),\\quad S(p-k)\\slashed{k}=S(p-k)D(p)-1",
      inputSymbols:["same_frozen_spacelike_AB_external_momenta_masses","free_D_slash_p_minus_m_and_S_inverse"],
      outputSymbols:["independent_external_endpoint_EOM_remainder"]},
    {id:"proper12_plus_external18_kernel_EOM_identity_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha(V_{proper12}^{\\alpha}+V_{external18}^{\\alpha})=\\mathcal E_{kernel}\\ne0\\quad\\mathrm{off\\ shell}",
      inputSymbols:["authenticated_proper12_current","eighteen_full_external_current_transverse_EOM_tensors","independent_external_endpoint_EOM_remainder"],
      outputSymbols:["bounded_kernel30_identity_not_full_connected_closure"]},
  ],[
    "Question: what do eighteen external photon placements add to the qualified proper12 subset off shell? The ledger is six kernels C_e,C_u,C_d,EU,ED,Q times charged legs e,u,d, each once. Outgoing exp(+ik.x) fixes pd=pu+pe+pnu+k; changed kernels share the same pnu. No source-background seed is added twice.",
    "Minimal kinetic action supplies -i e Q gamma and i S, hence relative +e Q on the same i Gamma4 convention. Outgoing e/u meet gamma^alpha S(p+k) on the left; incoming d has S(p-k) gamma^alpha on the right. Incoming orientation supplies no extra charge sign. Open [ubar_u,d] tensor [ubar_e,v_nu], upper alpha, gamma frame and np.kron order are fixed without crossing, transpose or spinor projection.",
    "Full finite shifted kernels are freshly integrated at40/72 and muR2/4GeV using the protected independent six-sector operator. Analytic propagators are checked against independent matrix inverses and explicit-index attachments. The proper12 shifted functions are comparison evidence after fresh calculation, not new external tensors or extra diagrams.",
    "The external contraction cancels the proper12 shifted-kernel RHS and leaves E_kernel=-Qe(D_e S_e)Gamma_e-Qu(D_u S_u)Gamma_u+Qd Gamma_d(S_d D_d), with leg-specific tensor placement. Nonzero inverse-external-propagator/EOM and transverse matrices remain retained. Off-shell k.V=0 is not required; xi dependence is retained in the same A/B positive-MS-mass spacelike NDR/EV/source convention.",
    "Each fourpoint raw d pole, Laurent/EV finite term and angular helper is externally attached once; the MS counterterm is minus the actual pole. Omega joins pair the explicit EOM helper and any proper-helper finite defect. Common7-operator inverse-transpose source compensation acts on TREE representatives only. No extra RI-on-loop, generated-EV second loop, parent total, field/input factor or helper enters the accepted sum.",
    "Gauged ordinary self energies and electromagnetic vertex corrections multiply the shifted TREE weak kernel, not one-loop Gamma4. K=D-a Sigma, S_full=S+a S Sigma S and k.Lambda=-Q times the oriented Sigma difference locate missing terms formally; Sigma/Lambda numerical values remain unassigned. Field/mass/charge/input/tree conversion and closed transverse vacuum polarization remain separate uncomputed complements, never assigned zero.",
    "Only external18 and the justified proper12+external18 kernel30 identity are qualified. Full connected/quantum BRST and physical EW/LSZ/soft/hadronic/nonpole/inelastic/transverse-current/field/GF/Vud/covariance matching remain open. No physical rate, signal, limit, certificate, radius or microscopic/geometric origin follows; no new original-loop integration is claimed.",
    "Beta W/B/B0/NEW, neutral independent real high-scale W/B, source W-only/high-scaleB0 with induced low eB and separate Rb/Cs, and Atomic E1 stay numerically separate. Pre-import and active-pool one-thread snapshots bound resource claims. Parent seals/failures and historical open-gate statements remain unchanged. Reflection locates without calculation or source authentication.",
  ]);
radiativeExternalEmissionSubset.units=[
  {symbol:"external18_kernel30_current_per_aeCD",unit:"1",quantity:"off_shell_external_and_kernel_subset_current",dimensionSignature:"1"},
  {symbol:"kernel30_EOM_per_aeCD",unit:"GeV",quantity:"inverse_external_propagator_EOM_tensor",dimensionSignature:"energy"},
  {symbol:"S_external",unit:"GeV^-1",quantity:"shifted_free_charged_fermion_propagator",dimensionSignature:"energy^-1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_source_coefficient",dimensionSignature:"energy^-3"},
];
radiativeExternalEmissionSubset.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-external18-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-external18-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_external18_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_external18_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_external18_run_v1.py"},
];
radiativeExternalEmissionSubset.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_external18_v1.py","scripts/research/electron_neutron_beta_radiative_external18_run_v1.py"];
radiativeExternalEmissionSubset.equationFamilies=["electron_neutron_beta_radiative_external18_v1"];
radiativeExternalEmissionSubset.hintKeys.equationFamilies=["electron_neutron_beta_radiative_external18_v1"];
radiativeExternalEmissionSubset.hintKeys.unitSignatures=["1","GeV","GeV^-1","GeV^-3"];

const radiativeQEDSelfVertex = make("electron.neutron_beta.radiative_qed_self_vertex",
  "Massive ordinary-QED self-energy and full gauged vertex building block",
  "Independent two-point and uncontracted three-point loops test oriented fermion Ward identities and bounded dressing pairs on actual tree weak kernels while retaining transverse, mass and inverse-propagator content.",
  "diagnostic","model",[
    {id:"independent_massive_QED_Sigma_Lambda_integrals_v2",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Sigma_f=Q_f^2\\int\\gamma_\\mu S_f(p-\\ell)\\gamma_\\nu D^{\\mu\\nu}(\\ell),\\quad\\Lambda_f^\\alpha=Q_f^3\\int\\gamma_\\mu S_f(a-\\ell)\\gamma^\\alpha S_f(b-\\ell)\\gamma_\\nu D^{\\mu\\nu}(\\ell)",
      inputSymbols:["actual_ordered_massive_QED_loop_numerators","frozen_AB_endpoints_open_NDR_MS_source_state"],
      outputSymbols:["full_Sigma_endpoint_and_uncontracted_Lambda_transverse_mass_tensors"]},
    {id:"oriented_self_vertex_offshell_Ward_v2",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"b-a=k,\\quad k_\\alpha\\Lambda_f^\\alpha=Q_f[\\Sigma_f(a)-\\Sigma_f(b)],\\quad\\delta Z_1=\\delta Z_2=-Q_f^2\\xi,\\quad\\delta Z_m=-3Q_f^2",
      inputSymbols:["full_Sigma_endpoint_and_uncontracted_Lambda_transverse_mass_tensors","independent_dimensional_pole_Laurent_and_counterterm_dictionary"],
      outputSymbols:["bounded_MS_fixed_reference_RI_fermion_Ward_building_block"]},
    {id:"one_loop_self_vertex_uses_tree_weak_kernel_only_v2",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"\\Delta J_{out}=\\Lambda S+Q\\gamma S\\Sigma S,\\quad\\Delta J_{in}=S\\Lambda+QS\\Sigma S\\gamma,\\quad\\Delta V=\\Delta J\\,\\Gamma_0\\quad(\\mathrm{oriented})",
      inputSymbols:["bounded_MS_fixed_reference_RI_fermion_Ward_building_block","actual_shifted_tree_weak_source_kernels"],
      outputSymbols:["three_bounded_tree_dressing_pairs_not_full_leg_connected_assembly"]},
  ],[
    "Question: can actual massive Sigma(p),Sigma(r) and every uncontracted Lambda^alpha be qualified before a self-energy leg assembly? One virtual QED loop carries Qf²/Qf³; open quark color is an identity, not a closed-loop factor3. Same synthetic A/B positive-MS-mass spacelike state, massless g+(xi-1)L, xi0/1/2, open NDR and held MS source conventions.",
    "K=slash(p)-m-a Sigma fixes the loop sign. Outgoing e/u use left a=p,right b=p+k; incoming d uses left a=p-k,right b=p. The actual numerator gamma_mu N(a-l) gamma^alpha N(b-l) gamma_nu is integrated first. No Ward or Sigma difference reconstructs transverse Lambda. Swapping endpoint order can preserve contraction while changing full matrices.",
    "Independent Gaussian40/72 and unshifted-original-loop routes, direct separate-propagator S3 and2048-node angle controls retain finite mass/EOM/transverse tensors. Exact d self/vertex poles, actual finite Laurent terms and original angular helper continuations stay distinct; integer d4/6 and dense numerator tests check their Clifford moments. Omitting Laurent constants is a negative control.",
    "At d4 Sigma pole is Q²[-xi slash(p)+(3+xi)m], Lambda pole Q³ xi gamma. Inverse-action deltaK has +Sigma_pole; counterterm added to Sigma has the opposite sign, and the vertex counterterm is -Lambda_pole. DeltaZ1=DeltaZ2 and deltaZm are UV statements, not finite physical input or LSZ values. Helpers and counterterms occur once.",
    "Fixed-reference RI uses the same physical-p vector coefficient v_ref at both endpoints: Sigma_RI=Sigma_MS-v_ref D and Lambda_RI=Lambda_MS+Q v_ref gamma. The weak operator/source finite map is inverse at TREE order; no extra finite field/RI correction acts on a one-loop weak kernel. No on-shell residue, pole mass, massless limit or physical finite charge/input choice is inferred.",
    "Actual shifted tree weak kernels and their source-background/external EOM ledger are evaluated. Three declared vertex-plus-internal-propagator self dressing pairs are checked on Gamma0, six graph placements total. Multiplying Gamma4^(1) would be two loops and is excluded. These pairs do not supply the full external-physical-leg amputation/residue or all tree-radiation field/input assembly.",
    "Full kernel30+leg/input joining, field/mass/charge/input/source-background tree conversion, closed transverse vacuum polarization and full connected/quantum BRST remain open. Physical EW/LSZ/soft/hadronic/GF/Vud/covariance matching is unassigned; no rate, signal, limit, certificate, radius or microscopic/geometric origin follows.",
    "Pre-import environment and active-pool one-thread snapshots qualify runtime resources. The v1 probe-norm API failure and original sources are preserved; v2 changes the Frobenius reduction API without changing loop formulas, states or tolerances. Beta W/B/B0/NEW, neutral independent real high-scale W/B, source W-only/high-B0 with induced low eB and separate Rb/Cs, and Atomic E1 stay numerically separate. Reflection is a locator, not calculation or source authentication.",
  ]);
radiativeQEDSelfVertex.units=[
  {symbol:"Sigma_per_a",unit:"GeV",quantity:"massive_off_shell_QED_self_energy_matrix",dimensionSignature:"energy"},
  {symbol:"Lambda_per_ae",unit:"1",quantity:"uncontracted_QED_vertex_matrix",dimensionSignature:"1"},
  {symbol:"deltaJ_per_ae",unit:"GeV^-1",quantity:"bounded_self_vertex_external_factor",dimensionSignature:"energy^-1"},
  {symbol:"CD_MS",unit:"GeV^-3",quantity:"unassigned_dimension7_weak_source",dimensionSignature:"energy^-3"},
];
radiativeQEDSelfVertex.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-self-vertex-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-self-vertex-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_self_vertex_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_self_vertex_v2.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_self_vertex_run_v2.py"},
];
radiativeQEDSelfVertex.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_self_vertex_v2.py","scripts/research/electron_neutron_beta_radiative_self_vertex_run_v2.py"];
radiativeQEDSelfVertex.equationFamilies=["electron_neutron_beta_radiative_self_vertex_v2"];
radiativeQEDSelfVertex.hintKeys.equationFamilies=["electron_neutron_beta_radiative_self_vertex_v2"];
radiativeQEDSelfVertex.hintKeys.unitSignatures=["GeV","1","GeV^-1","GeV^-3"];

const radiativeDressedAmputation = make("electron.neutron_beta.radiative_dressed_amputation",
  "Consistently dressed-amputated open-fermion radiation subassembly",
  "A complete one-loop connected inventory is expanded before physical-leg amputation, retaining the independent nonzero EOM identity and the shifted connected Green-function identity in one fixed source/input coordinate.",
  "diagnostic","model",[
    {id:"one_loop_connected_and_dressed_amputation_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"G_5=P_{out}A_5P_{in},\\quad A_5=(K_u\\otimes K_e)G_5(K_d\\otimes1),\\quad K=D-a\\Sigma,\\quad S=K^{-1}+O(a^2)",
      inputSymbols:["authenticated_proper12_external18_and_Sigma_Lambda","fixed_MS_fields_masses_coupling_weak_source_coordinate"],
      outputSymbols:["fully_dressed_amputated_open_fermion_one_loop_current"]},
    {id:"dressed_amputated_offshell_functional_EOM_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha A_5^\\alpha=\\mathcal E[K(p),S(r),\\Gamma_f]\\ne0,\\quad r_{e,u}=p+k,\\quad r_d=p-k",
      inputSymbols:["fully_dressed_amputated_open_fermion_one_loop_current","independent_dressed_inverse_and_shifted_tree_kernel_products"],
      outputSymbols:["nonzero_offshell_EOM_identity_in_fixed_coordinate"]},
    {id:"connected_open_fermion_shifted_Green_Ward_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha G_5^\\alpha=Q_dG_{4,d}-Q_uG_{4,u}-Q_eG_{4,e}\\quad\\mathrm{through}\\ O(a)",
      inputSymbols:["connected_open_fermion_Green_function","independently_assembled_shifted_full_propagator_Green4_functions"],
      outputSymbols:["bounded_open_fermion_functional_identity_not_full_QED_BRST"]},
  ],[
    "Question: which connected function is consistently amputated? Primary coordinates are the inherited renormalized MS charged fields/masses/e and zero-epsilon NDR EA/EB weak source, with CD unassigned. All physical charged external legs use fully DRESSED K=D-a Sigma, inverse to the same S; the neutrino is a fixed free amputated spectator. No LSZ or on-shell limit is taken.",
    "The connected inventory is kernel30 plus six internal-r self/vertex placements plus twelve physical self placements on four tree radiation seeds, total48. Twelve matching dressed-amputator terms cancel those physical self placements individually. Exactly36 surviving loop placements remain: proper12+external18 and three tree dressing pairs. No earlier total is an extra accepted diagram.",
    "Products retain coefficients0/1 exactly modulo a²; no small numerical loop parameter is chosen. Ordinary Sigma/Lambda multiply actual shifted Gamma0, never Gamma4^(1). Source-background and ordinary tree vertices are all retained, as are full transverse/mass/EOM matrices. Off-shell k.A=0 is not required and xi dependence remains in frozen spacelike A/B states.",
    "The EOM RHS is independently multiplied from dressed K(p),S(r),Gamma_f. A separate connected RHS uses shifted fully dressed external propagators and Gamma_f; no stored Ward residual or selected numerical cancellation defines either target. Large unamputated Green matrices use the same frozen mixed tolerance against their nonzero reference norm.",
    "MS poles/counterterms, Gaussian finite Laurent constants and angular helpers occur once. The weak proper counterterm is inherited in its existing combined field/source allocation; no extra half-field factor is appended. Fresh shifted six-sector kernels check parent data after calculation. Parent original-loop qualifications remain preserved; no new original-loop integration is claimed here.",
    "Fixed-reference RI uses the same v_ref at p/r. Intrinsic weak field/operator factors cancel once, while the inverse source map and physical-field/amputator counts give source-weighted connected factor1-a z and amputated factor1+a z. The seven-operator EV/source compensation uses TREE representatives only. No second RI/EV/source loop acts on a one-loop weak kernel.",
    "Unknown measured-input mass, eA, CD and external-state/LSZ choices stay symbolic response directions, never fitted to remove an EOM remainder. Free/dressed convention mixing, missing/duplicate physical or internal self terms, Ward-blind Lambda order, unpaired RI, duplicate source/helper and forbidden degree2 products are separate falsifiers.",
    "Only the fixed-coordinate dressed-amputated OPEN-FERMION subassembly is qualified. Closed transverse vacuum polarization, photon/charge/background input completion, full quantum BRST and physical EW/LSZ/soft/hadronic/GF/Vud/covariance matching remain open. No neutron/pp observable, physical coefficient, rate, signal, limit, certificate, radius or microscopic origin follows.",
    "Pre-import and active-pool one-thread snapshots qualify resources. All prior seals/failures/API/annotation repairs stay unchanged. Beta W/B/B0/NEW, neutral independent real high-scale W/B, source W-only/high-B0 with induced low eB and separate Rb/Cs, and Atomic E1 stay numerically separate. Reflection is a read-only locator, not calculation or source authentication.",
  ]);
radiativeDressedAmputation.units=[
  {symbol:"A_open_per_eCD",unit:"1",quantity:"dressed_amputated_off_shell_current",dimensionSignature:"1"},
  {symbol:"E_open_per_eCD",unit:"GeV",quantity:"dressed_inverse_propagator_EOM_tensor",dimensionSignature:"energy"},
  {symbol:"G5_open_per_eCD",unit:"GeV^-3",quantity:"unamputated_connected_radiative_Green_tensor",dimensionSignature:"energy^-3"},
  {symbol:"G4_open_per_CD",unit:"GeV^-2",quantity:"shifted_connected_nonradiative_Green_tensor",dimensionSignature:"energy^-2"},
];
radiativeDressedAmputation.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-amputation-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-amputation-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_amputation_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_amputation_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_amputation_run_v1.py"},
];
radiativeDressedAmputation.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_amputation_v1.py","scripts/research/electron_neutron_beta_radiative_amputation_run_v1.py"];
radiativeDressedAmputation.equationFamilies=["electron_neutron_beta_radiative_amputation_v1"];
radiativeDressedAmputation.hintKeys.equationFamilies=["electron_neutron_beta_radiative_amputation_v1"];
radiativeDressedAmputation.hintKeys.unitSignatures=["1","GeV","GeV^-3","GeV^-2"];

const radiativeGenericClosedVP = make("electron.neutron_beta.radiative_generic_closed_vp",
  "Generic massive Dirac vacuum polarization and completeD source channel",
  "An unprojected closed-Dirac tensor is integrated before testing longitudinal cancellation, with exact-dimensional finite pieces, an independent cut and dispersion route, and one literal source-photon contraction.",
  "diagnostic","model",[
    {id:"generic_closed_Dirac_unprojected_tensor_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Pi^{\\alpha\\beta}=-nq^2\\int\\frac{\\mathrm{tr}[\\gamma^\\alpha(\\ell\\!/+m)\\gamma^\\beta(\\ell\\!/+k\\!/+m)]}{D_\\ell D_{\\ell+k}}",
      inputSymbols:["positive_mass_GeV_real_charge_explicit_integer_multiplicity","Lorentz_momentum_GeV_MSbar_scale_GeV"],
      outputSymbols:["unprojected_generic_closed_Pi_GeV2"]},
    {id:"generic_closed_Dirac_independent_transversality_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"k_\\alpha\\Pi^{\\alpha\\beta}=0,\\quad\\rho(s)=\\frac43nq^2\\sqrt{1-4m^2/s}(1+2m^2/s)",
      inputSymbols:["unprojected_generic_closed_Pi_GeV2","independent_free_Dirac_pair_cut_and_dispersion"],
      outputSymbols:["bounded_generic_tensor_longitudinal_and_cut_checks"]},
    {id:"completeD_single_source_photon_closed_loop_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"V_{closed}^{\\alpha}=-B_0^\\rho(K_{\\gamma0}^{-1})_{\\rho\\sigma}\\Pi^{\\sigma\\alpha}",
      inputSymbols:["unprojected_generic_closed_Pi_GeV2","authenticated_completeD_tree_source_current","same_action_photon_inverse_and_MS_counterterms"],
      outputSymbols:["generic_closed_source_current_per_aeCD"]},
  ],[
    "Question: what does one named positive-mass Dirac species contribute before any physical species sum? Inputs are m>0GeV, real q and explicit positive integer n; color is never automatically3. chi_A/chi_B and all mass/timelike controls are synthetic and evaluated separately, never a physical electron/quark/hadron assignment or sum.",
    "Same metric+---, traceI=4 open NDR, d=4-2epsilon and inherited MSbar normalization. The versioned tensor operator independently integrates five unreduced finite pieces before any scalar comparison or projection. Direct loop traces and normalized integerD4/6 Clifford holdouts retain the closed-fermion sign.",
    "The exact-d identity (2/d-1)*I2=-Delta*I0 follows from gamma recurrence. Separate nonzero radial -Delta/2 and angular pole-times-epsilon +Delta/2 terms cancel in THIS vector two-point class only. No generic evanescent cancellation rule is inferred. Photon-mass and longitudinal terms are independently summed, never set to zero.",
    "Independent80-digit unreduced tensors, Gauss40/72 refinement, a once-subtracted spectral dispersion integral, and an actual free-Dirac two-particle trace/cut constrain full tensor sign and finite content. Original unshifted absolutely convergent d=3/2,7/4 integrals independently evaluate parallel/perpendicular components at128/192 nodes. These nonphysical dimensions and the internal cut do not supply external weak LSZ.",
    "Synthetic heavy/light mass approaches use explicit analytic remainder bounds; the MS threshold logarithm is retained. Fresh muR2/4GeV integrals, Lorentz rotation/boost, charge conjugation and explicit multiplicity scaling are tested. No quadrature or numerical tolerance is retuned after output.",
    "The same linear completeD A_total vertex B0 has no background-times-quantum seagull. One source vertex, one photon propagator and one closed loop give -B0 Kgamma_inverse Pi, checked at xi0/1/2 before comparison with -pi_MS B0_T. No one-loop open kernel is inserted and no full open-plus-closed assembly is claimed.",
    "MS deltaZA=-4nq²/3 and deltaZe=-deltaZA/2 are pole coefficients; the photon counterterm and source contraction occur once. deltaZe+deltaZA/2=0 in the covariant source eA factor. Finite fA, fe, fCD remain unassigned; fA response is +T and -B0_T. Measured eA/CD response belongs to COMPLETE tree radiation, never an extra factor on this one-loop block.",
    "Omitted radial/angular finite pieces, a Ward-blind wrong overall loop sign, duplicate photon counterterm, unpaired charge/half-field factors and forbidden second-loop products are explicit falsifiers. The original37/38 test record is retained: the qualified test applies the unchanged mixed tolerance to the actual nonzero scale response instead of its already subtracted zero image; no numerical data or formula changes.",
    "Only a generic closed block and its declared source-channel operator are qualified. Physical species/hadronic input, finite photon/charge/background/weak-source measured inputs, full open-plus-closed assembly, quantum BRST and physical matching remain open. No physical rate, signal, limit, certificate, radius or microscopic origin follows. Beta, neutral, source and Atomic E1 benchmarks remain numerically distinct. Reflection is a read-only locator.",
  ]);
radiativeGenericClosedVP.units=[
  {symbol:"Pi_closed",unit:"GeV^2",quantity:"generic_Dirac_photon_1PI_tensor",dimensionSignature:"energy^2"},
  {symbol:"pi_closed",unit:"1",quantity:"generic_Dirac_scalar_comparison_after_tensor",dimensionSignature:"1"},
  {symbol:"V_closed_per_aeCD",unit:"1",quantity:"generic_closed_source_radiative_current",dimensionSignature:"1"},
];
radiativeGenericClosedVP.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-closed-vp-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-closed-vp-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_closed_vp_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_closed_vp_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_closed_vp_run_v1.py"},
];
radiativeGenericClosedVP.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_closed_vp_v1.py","scripts/research/electron_neutron_beta_radiative_closed_vp_run_v1.py"];
radiativeGenericClosedVP.equationFamilies=["electron_neutron_beta_radiative_closed_vp_v1"];
radiativeGenericClosedVP.hintKeys.equationFamilies=["electron_neutron_beta_radiative_closed_vp_v1"];
radiativeGenericClosedVP.hintKeys.unitSignatures=["GeV^2","1"];

const radiativePhotonLegInventory = make("electron.neutron_beta.radiative_photon_leg_inventory",
  "Four-seed photon-reducible inventory and explicit off-shell photon-leg maps",
  "One connected photon Green function identifies four closed-Dirac insertions and separates retained, free-amputated and dressed-amputated photon conventions before conditional one-species recombination.",
  "diagnostic","model",[
    {id:"complete_four_tree_photon_reducible_inventory_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"J_0=J_{source}+J_e+J_u+J_d,\\quad D_1=-D_0\\Pi D_0,\\quad V_s=-\\Pi D_0J_s",
      inputSymbols:["authenticated_generic_unprojected_Pi_GeV2","independently_rebuilt_completeD_four_tree_currents","declared_offshell_photon_propagator"],
      outputSymbols:["four_uncontracted_photon_reducible_currents"]},
    {id:"same_connected_photon_leg_amputation_maps_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"H=D G_{open},\\quad h=D A_{open},\\quad K_0h=A_{open}+a\\sum_sV_s,\\quad Kh=A_{open}+O(a^2)",
      inputSymbols:["four_uncontracted_photon_reducible_currents","authenticated_dressed_charged_leg_Green_and_inverse_jets"],
      outputSymbols:["conditional_free_or_dressed_photon_amputated_one_species_current"]},
    {id:"photon_leg_offshell_functional_and_coordinate_checks_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"kN_{free}=kN_{full}=E_{open},\\quad kH=-\\xi_\\gamma R_4/k^2,\\quad Z_e\\sqrt{Z_A}=1",
      inputSymbols:["conditional_free_or_dressed_photon_amputated_one_species_current","independent_EOM_and_shifted_Green4_RHS","paired_photon_charge_background_source_coordinates"],
      outputSymbols:["bounded_offshell_inventory_and_leg_coordinate_qualification"]},
  ],[
    "Question: which tree radiation seeds acquire a photon-reducible closed loop in the SAME connected function? All FOUR: source contact and ordinary e,u,d emissions. B0 alone is one authenticated channel. Independent source-action Dirac matrices, dense propagator inverses and indexed spinor contractions rebuild the full tree and nonzero EOM/shifted-Green targets.",
    "Same positive MS masses, metric+---, traceI4 open NDR and fixed source coordinate. Generic chi_A/chi_B controls remain separate synthetic species, never a real particle/color/hadronic sum. The accepted FULL unprojected Pi, pole and high-scale tensors are reused without new loop integration. Weak external masses are distinct from chi masses.",
    "The retained photon is D=D0-a D0 Pi D0, inverse to K=K0+a Pi modulo a². Charged physical legs use the parent's fully DRESSED amputation throughout. Retaining the photon keeps four D1J_s insertions; FREE photon amputation keeps four V_s=-Pi D0J_s; FULL DRESSED photon amputation cancels EACH with its matching +Pi D0J_s inverse term. This is an off-shell inverse map, never LSZ.",
    "Frozen graph ledger:48 open connected plus4 photon-reducible=52; charged amputation cancels12, leaving40 for free photon amputation; four photon inverse terms then leave36 in full photon amputation. VP on any one-loop open kernel or charged self/amputator correction is degree2 with accepted multiplicity0. The linear source has no additional photon seagull.",
    "The79 parent checks precede the inventory;32 inventory checks PASS BEFORE conditional recombination, followed by the full48-check battery. Full uncontracted channel tensors and independent inverses are tested. Omissions/duplicates/wrong signs and B0-only/convention mixing can be Ward-blind and are rejected by nonzero full tensor errors.",
    "Independent xi_gamma=.5,1,2 nonsingular inverses and xi_gamma0 Landau limit are distinct from internal open-loop xi_f0/1/2. Retained H/h have longitudinal gauge dependence; free/full amputated currents have the same nonzero independent E_open identity. Raw Landau remainders are retained, with the frozen component-paired identity tested against actual nonzero terms using unchanged mixed tolerances.",
    "Every tree seed has one photon two-point CT and one cancelling charge/half-photon-field pole pair; there is no source-contact-only exception. xi_bare=ZA xi yields a transverse deltaZA*T kinetic CT. Finite coordinate audit includes A/mean background, e, xi, external j and inverse weak-CD source together; no extra factor acts on a loop block.",
    "The FREE probe B_free=D0j has a different induced off-shell coordinate law from the full mean probe B_full=Dj. Their associated free/full amputated vertices transform with the inverse paired law. Applying the full mean-field law to B_free is an explicit nonzero false join. Formal z=3/7,c=2/9 are coordinate checks, not selected measured inputs.",
    "Only conditional fixed-coordinate one-synthetic-species partonic open-plus-closed maps are qualified. Physical species/hadronic input, finite measured photon/charge/background/weak-source choices, LSZ/EW/soft/GF/Vud/covariance and full quantum BRST completion remain open. No physical rate, signal, limit, certificate, radius or origin claim. Parent repairs/seals remain immutable; beta, neutral, source and Atomic E1 have no numerical cross-import. Reflection only locates.",
  ]);
radiativePhotonLegInventory.units=[
  {symbol:"N_photon_amputated",unit:"1",quantity:"conditional_photon_amputated_radiative_current",dimensionSignature:"1"},
  {symbol:"h_retained_photon",unit:"GeV^-2",quantity:"charged_amputated_retained_photon_Green_tensor",dimensionSignature:"energy^-2"},
  {symbol:"H_retained_photon",unit:"GeV^-5",quantity:"charged_and_photon_connected_Green_tensor",dimensionSignature:"energy^-5"},
];
radiativePhotonLegInventory.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-photon-leg-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-radiative-photon-leg-result-2026-11-04.md"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_radiative_photon_leg_receipt_v1.json"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_photon_leg_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_radiative_photon_leg_run_v1.py"},
];
radiativePhotonLegInventory.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_radiative_photon_leg_v1.py","scripts/research/electron_neutron_beta_radiative_photon_leg_run_v1.py"];
radiativePhotonLegInventory.equationFamilies=["electron_neutron_beta_radiative_photon_leg_v1"];
radiativePhotonLegInventory.hintKeys.equationFamilies=["electron_neutron_beta_radiative_photon_leg_v1"];
radiativePhotonLegInventory.hintKeys.unitSignatures=["1","GeV^-2","GeV^-5"];

const muonChargedDRealPhoton = make("electron.input.muon_GF_charged_D_real_photon",
  "Exact-mass charged-D radiative muon amplitude and bounded soft logarithm",
  "The signed four-lepton action supplies electron emission, incoming-muon emission and one derivative contact, qualified before a compact leading soft-log response is integrated.",
  "diagnostic","model",[
    {id:"muon_charged_D_real_photon_three_channel_amplitude_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\mathcal M_\\gamma=-2\\sqrt2G_Fe\\epsilon^*_\\alpha(R_e^\\alpha+R_\\mu^\\alpha+R_{contact}^\\alpha),\\quad R=R_0+rR_D",
      inputSymbols:["authenticated_signed_four_lepton_D_source","exact_muon_electron_masses_MeV","bounded_real_photon_four_body_kinematics","symbolic_real_r_MeVminus1"],
      outputSymbols:["uncontracted_muon_radiative_spin_amplitudes_SM_D","radiative_SM_and_linear_r_spin_tensors"]},
    {id:"muon_real_photon_Ward_and_soft_operator_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"l_\\alpha R^\\alpha=0\\quad\\mathrm{on\\ shell},\\quad R^\\alpha=S^\\alpha\\mathcal M_{0,reduced}+R_{finite}^\\alpha,\\quad S^\\alpha=Q_ep^\\alpha/(pl)-Q_\\mu P^\\alpha/(Pl)",
      inputSymbols:["uncontracted_muon_radiative_spin_amplitudes_SM_D","authenticated_local_nonradiative_muon_amplitude"],
      outputSymbols:["bounded_radiative_Ward_soft_and_chirality_controls"]},
    {id:"muon_charged_D_leading_real_soft_log_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Gamma_{real,soft}/\\Gamma_{SM,Born}=\\frac\\alpha\\pi\\ln(\\omega_{hi}/\\omega_{lo})(A_0+rA_1),\\quad B(\\beta)=2\\operatorname{atanh}(\\beta)/\\beta-2",
      inputSymbols:["authenticated_finite_mass_Born_weights_and_normalization","independent_soft_angular_factor","soft_muon_rest_frame_energy_cut_ratio_symbolic"],
      outputSymbols:["partial_charged_D_real_soft_log_coefficients_not_inclusive_GF"]},
  ],[
    "Question: what is the first charged-D REAL photon contribution to muon GF input? Same signed direct-tree source, leading Fermi order, exact me=0.51099895069MeV and mmu=105.6583755MeV. r stays real/symbolic MeV^-1. No quark radiation arrays, numerical r, alpha or physical cut is imported or selected.",
    "Exactly three action-required channels: outgoing electron, incoming muon and derivative-source contact. Qe=Qmu=-1; the electron weak vertex uses q+l and the muon uses q=p+k. The contact is -Qmu*r*i sigma^(alpha a)PL from the same charged derivative, never a separate electromagnetic electron dipole.",
    "All uncontracted spinor components, transverse and numerator mass terms remain. Initial muon spin average is1/2; final spins and two physical photon polarizations are summed. Full4x4 Lorentz spin tensors agree with independent16x16 Dirac traces and the covariant -g sum. On-shell Ward, photon gauge shifts and spatial rotation are checked.",
    "The authenticated local nonradiative vertex fixes the sign of the leading soft factor. An independently authored finite soft remainder checks the exact full amplitude; four shrinking physical photon energies check the bounded soft approach. A true nonradiative limit is checked without redoing the old integrated tree spectrum, width or GF/Vud Jacobian.",
    "Zero-mass interference vanishes at bounded noncollinear kinematics while the unused unit-D amplitude need not. Wrong contact/muon signs, wrong shifted q and dropped numerator masses fail controls. A whole-D sign flip and duplicate -me*SM descendant can be Ward-blind but change the authenticated interference/soft response. No r² prediction is admitted.",
    "The28 amplitude checks PASS BEFORE newly weighted soft-log integration;36 final numerical checks qualify the compact packet. Independent angular quadrature, Gauss64/96/160 and50-digit integration compute only the new Born-weighted B(beta) integrals. Normalization to the linear NP Born width requires A1-Kmu*A0. This is a leading soft logarithm, not a finite-cut spectrum, virtual-real cancellation or inclusive GF correction.",
    "The electromagnetic ELECTRON dipole real/virtual contribution and its EW/high-scale CeW/CeB map remain None, not zero. Induced four-lepton/current/scalar/tensor operators, weak couplings, virtual charged-D/SM interference, finite source/input/old-vs-NEW transport and acceptance/shape extraction remain separate unknowns. The separate SM hard remainder is never appended to dipole columns.",
    "Frozen resources require pre-import and active-pool threads1, RAM/commit headroom, peak Python working set<=384MiB and each new JSON<=2MiB. Hashes are streamed; no250MB parent photon-leg arrays are loaded or duplicated. Parent failures/repairs are immutable. The author replayed the prior photon packet; the coordinator checked hashes/read its report and did NOT repeat that large replay.",
    "Diagnostic partial real-emission/source branch only. No physical W/B or complete GF correction, LSZ/BRST/finite matching, neutron/solar transfer, bound, certificate or radius. Neutral/source/Atomic E1 numerical inputs and unpooled Rb/Cs remain separate. Reflection only locates and authenticates no calculation/source evidence.",
  ]);
muonChargedDRealPhoton.units=[
  {symbol:"R_SM_gamma",unit:"MeV",quantity:"radiative_muon_spin_amplitude_per_GF_e",dimensionSignature:"energy"},
  {symbol:"R_D_gamma",unit:"MeV^2",quantity:"unit_r_radiative_muon_spin_amplitude_per_GF_e",dimensionSignature:"energy^2"},
  {symbol:"A0_soft",unit:"1",quantity:"SM_leading_real_soft_log_coefficient",dimensionSignature:"1"},
  {symbol:"A1_soft",unit:"MeV",quantity:"charged_D_leading_real_soft_log_derivative_per_r",dimensionSignature:"energy"},
];
muonChargedDRealPhoton.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-real-photon-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-real-photon-result-2026-11-04.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_real_photon_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_real_photon_run_v1.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_muon_real_photon_receipt_v1.json"},
];
muonChargedDRealPhoton.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_muon_real_photon_v1.py","scripts/research/electron_neutron_beta_muon_real_photon_run_v1.py"];
muonChargedDRealPhoton.equationFamilies=["electron_neutron_beta_muon_real_photon_v1"];
muonChargedDRealPhoton.hintKeys.equationFamilies=["electron_neutron_beta_muon_real_photon_v1"];
muonChargedDRealPhoton.hintKeys.unitSignatures=["MeV","MeV^2","1"];

const muonChargedDSoftIR = make("electron.input.muon_GF_charged_D_soft_IR_cancellation",
  "Same-regulator virtual-soft and real-soft muon singularity cancellation",
  "Actual eikonal exchange and on-shell half residues are computed independently before converting real radiation to the same photon-mass regulator and checking both linear-r interference placements.",
  "diagnostic","model",[
    {id:"muon_virtual_soft_exchange_residue_loop_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"v=-I_{exchange}+I_e/2+I_\\mu/2,\\quad J_{PV}=\\int_0^\\infty q^2dq[(q^2+\\lambda^2)^{-3/2}-(q^2+\\mu_s^2)^{-3/2}]",
      inputSymbols:["physical_muon_electron_masses_and_Born_energy","photon_mass_IR_and_frozen_PV_soft_subtraction","same_signed_four_lepton_source"],
      outputSymbols:["independently_computed_virtual_soft_amplitude_factor"]},
    {id:"muon_massive_real_soft_regulator_conversion_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"R_\\lambda=\\int_0^{\\operatorname{acosh}(\\Delta/\\lambda)}\\tanh^2t\\,A(\\beta,\\tanh t)dt=B\\ln(2\\Delta/\\lambda)+C+O(\\lambda^2)",
      inputSymbols:["actual_conserved_massive_photon_eikonal_current","muon_rest_frame_soft_separator_and_photon_mass"],
      outputSymbols:["same_photon_mass_real_soft_factor_and_finite_conversion"]},
    {id:"muon_soft_IR_two_interference_cancellation_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"R_\\lambda+2v\\to B\\ln(2\\Delta/\\mu_s)+C,\\quad I_{\\alpha r}=2\\Re(M_0^*\\delta M_D+\\delta M_0^*M_D)",
      inputSymbols:["independently_computed_virtual_soft_amplitude_factor","same_photon_mass_real_soft_factor_and_finite_conversion","authenticated_Born_SM_D_amplitudes_and_weights"],
      outputSymbols:["partial_soft_singular_cancellation_not_inclusive_GF"]},
  ],[
    "Question: do independently computed virtual and real soft singularities cancel in the SAME physical-mass muon/r benchmark? Frozen photon mass lambda, Feynman-gauge eikonal PV subtraction muS=mmu/16 and muon-rest energy separator Delta=mmu/1000. The current-EW charged-D source stays fixed; full UV/source mixing and finite nonsoft matching remain unknown.",
    "The actual virtual loop uses both future eikonal poles above and the clockwise positive-photon-pole residue below. Exchange is negative; each external on-shell half residue is positive from the independently differentiated soft self energy. Rest radial quadrature and interpolated-velocity/angular coefficients precede any real comparison. Original muon-frame photon-pole60-digit controls are independent; virtual is never defined by minus a saved real log.",
    "The real photon has the SAME mass lambda and measure q²dq/w³. Current conservation removes the massive polarization longitudinal term. Its finite conversion is B ln2+C relative to an energy lower cut Elo=lambda; a lower energy cut is not automatically the photon-mass regulator. Analytic finite-lambda, UV and conversion-tail bounds are reported separately from numerical tolerance.",
    "BOTH SM_tree*D_virtual and SM_virtual*D_tree interference placements are computed from tiny actual Born/virtual spin arrays with initial muon spin average1/2. Each gives v*S1; the pair gives2v*S1. Omitting either term, the virtual exchange sign or an on-shell half residue leaves a regulator singularity. Exact positive charged masses and energy-dependent/integrated weights are retained.",
    "The independent virtual singular rows are compared with authenticated real rows only after calculation. Real/virtual sums are checked at four lambda/Delta values, at fixed energy and with48/80/128 new Born-weighted quadratures. The old tree spectrum, f, Kmu and GF/Vud fit are reused without recomputation. Delta and muS dependence remain; no inclusive deltaGF or Rmu_W/B is obtained.",
    "Whole-D sign reversal and a duplicate -me*SM descendant can still cancel IR while changing the authenticated source/interference response. IR cancellation is not source matching. Massless Born chirality is checked separately; the virtual kernel rejects m0 because of its collinear logarithm. No r², chosen physical alpha or finite source/input conversion is admitted.",
    "Original virtual15/16 plus one ledger-key KeyError and the later RAM preflight failure are preserved. Qualified virtual17 PASS before real work;37 final checks pass with no formula, input, grid or tolerance change. Original virtual payload stays unchanged; scalar helpers are re-evaluated read-only, not mislabeled as zero quadrature calls. One-thread, RAM/commit,384MiB peak and2MiB per-JSON guards remain unchanged.",
    "Only the eikonal singular soft block and its regulator conversion are qualified. Finite nonsoft virtual, hard real, full UV/source/input matching, electromagnetic electron dipole/induced operators and high-scale/old-vs-NEW maps remain explicit unknowns. No physical GF extraction, neutron/solar transfer, bound, certificate or radius; Rb/Cs and all numerical benchmarks remain separate. Reflection only locates.",
  ]);
muonChargedDSoftIR.units=[
  {symbol:"v_virtual_soft",unit:"1",quantity:"soft_virtual_amplitude_factor_per_alpha_over_pi",dimensionSignature:"1"},
  {symbol:"R_real_massive_soft",unit:"1",quantity:"photon_mass_regulated_real_soft_factor_per_alpha_over_pi",dimensionSignature:"1"},
  {symbol:"integrated_soft_D",unit:"MeV",quantity:"partial_linear_r_soft_rate_derivative",dimensionSignature:"energy"},
];
muonChargedDSoftIR.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-soft-ir-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-soft-ir-result-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-soft-ir-qualification-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-soft-ir-qualification-clarification-2026-11-04.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_soft_ir_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_soft_ir_run_v2.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_muon_soft_ir_receipt_v1.json"},
];
muonChargedDSoftIR.hintKeys.repoPaths=["scripts/research/electron_neutron_beta_muon_soft_ir_v1.py","scripts/research/electron_neutron_beta_muon_soft_ir_run_v2.py"];
muonChargedDSoftIR.equationFamilies=["electron_neutron_beta_muon_soft_ir_v1"];
muonChargedDSoftIR.hintKeys.equationFamilies=["electron_neutron_beta_muon_soft_ir_v1"];
muonChargedDSoftIR.hintKeys.unitSignatures=["1","MeV"];

const muonChargedDHardReal = make("electron.input.muon_GF_charged_D_hard_real",
  "Finite resolved charged-D muon hard-real radiation",
  "Exact massive-electron four-body radiation above a positive muon-rest photon-energy separator gives diagnostic SM and linear charged-D coefficients with below-cut and virtual/source terms still open.",
  "diagnostic","model",[
    {id:"muon_charged_D_resolved_hard_rate_v1",role:"transform",operatorKind:"noncomputable_reference",
      displayLatex:"\\Gamma_{hard}(\\Delta)/\\Gamma_{SM,Born}=(\\alpha/\\pi)[H_0(\\Delta)+rH_1(\\Delta)],\\quad H_i={12\\over M^6 f}\\int_{\\omega>\\Delta}p_e\\omega S_i\\,dE_e d\\omega dc",
      inputSymbols:["same_signed_muon_real_four_lepton_amplitude","exact_physical_me_M_muon_rest_separator","parent_SM_Born_f_and_spin_average"],
      outputSymbols:["resolved_H0_dimensionless_H1_MeV"]},
    {id:"muon_charged_D_resolved_power_shell_v1",role:"constraint",operatorKind:"noncomputable_reference",
      displayLatex:"P_i(a,b)=H_i(a)-H_i(b)-A_i\\ln(b/a),\\quad R_{below,i}(\\Delta)=\\int_0^\\Delta[D_i(\\omega)-A_i]d\\ln\\omega",
      inputSymbols:["resolved_H0_dimensionless_H1_MeV","same_regulator_soft_limit_A0_A1"],
      outputSymbols:["resolved_power_shells_not_absolute_below_cut_or_inclusive_GF"]},
  ],[
    "Question: what is the finite hard-real SM/linear-r rate above a fixed positive muon-rest energy separator for the authenticated complete charged-D muon amplitude? Same signed electron/muon/contact source, exact physical me/M, leading Fermi order and initial muon spin average1/2; real r[MeV^-1] and alpha remain symbolic.",
    "Absolute phase dPhi4=pe*omega/(256pi^5)dE domega dc and normalization12/(M^6*f) use the unchanged SM Born width. Full Fierz matrices and rank2/rank3 neutrino moments agree with original spin traces using independent octahedral and cube angular designs. Recursive massive/massless and independent cut phase-volume checks precede rates.",
    "Independent photon-first Q rest and electron-first R rest phase factorizations cover exact collinear/endpoints and share the independently trace-validated kernel; these are not independent full-amplitude codes. Both require two successive refinements and route agreement under2e-11abs+1e-10rel. Signed-source whole-D sign reversal, duplicate -me*SM and separate massless noncollinear chirality controls remain.",
    "The original lab route NONCONVERGED at n80 is preserved with all checkpoints and host interruption. A method-repair v2 frozen before new rates changes only exact numerical coordinates, with unchanged physical inputs, tolerances and order ladder. Original controls24+6 new phase controls precede new rates;44 final checks and85 strict normalized comparisons qualify the compact packet. Two additional original16x16 trace gates retain288 full-domain phase nodes: the original point failure is preserved and a frozen60-digit Lorentz construction repairs boost precision without changing matrices or tolerance. Pools1, batch256, RAM/commit,384MiB peak and2MiB JSON limits remain.",
    "The v2 fixed-photon surface also exhausted its unchanged ladder and remains a typed NONCONVERGED failure. Frozen surface-v3 resolves the analytically derived w*rho² admission layer with an exact log Nmin map; two independent Jacobian/domain checks precede the same two-success derivative protocol. Qualified hard-rate checkpoints are reused, not regenerated. Transient ENOSPC affected only an unsealed new script before freezing; no cleanup or immutable-input changes occurred.",
    "Independent cut-window/surface derivatives and nonzero full-minus-eikonal resolved shells are calculated. The absolute below-cut power remainder UNKNOWN and nonsoft virtual/source/input UNKNOWN cannot be replaced by leading-soft logs. Common photon-mass conversion uses the lambda0 soft limit; Delta is not lambda. There is no local soft subtraction, and no inclusive GF or Rmu_W/B is obtained.",
    "Finite electromagnetic electron dipole/induced operators, full source/UV/input matching, high-scale/old-vs-NEW maps and physical neutron/solar/bound/certificate/radius authority remain open. No old tree fit or large photon arrays are regenerated. The source-chat hold remains active; numerical benchmarks stay distinct. Reflection is a read-only locator, not calculation or source authentication.",
  ]);
muonChargedDHardReal.units=[
  {symbol:"H0_hard",unit:"1",quantity:"resolved_SM_hard_rate_per_alpha_over_pi",dimensionSignature:"1"},
  {symbol:"H1_hard",unit:"MeV",quantity:"resolved_charged_D_hard_rate_derivative_per_alpha_over_pi",dimensionSignature:"energy"},
  {symbol:"Delta_hard",unit:"MeV",quantity:"muon_rest_photon_energy_separator",dimensionSignature:"energy"},
];
muonChargedDHardReal.sourceRefs=[
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-hard-real-intake-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-hard-real-result-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-hard-real-connection-review-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-hard-real-method-repair-v2-2026-11-04.md"},
  {kind:"doc",path:"docs/research/electron-neutron-beta-muon-hard-real-surface-map-v3-2026-11-04.md"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_hard_real_v1.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_hard_real_v2.py"},
  {kind:"repo_module",path:"scripts/research/electron_neutron_beta_muon_hard_real_v3.py"},
  {kind:"artifact",path:"scripts/research/data/electron_neutron_beta_muon_hard_real_receipt_v1.json"},
];
muonChargedDHardReal.equationFamilies=["electron_neutron_beta_muon_hard_real_v1"];
muonChargedDHardReal.hintKeys.equationFamilies=["electron_neutron_beta_muon_hard_real_v1"];
muonChargedDHardReal.hintKeys.repoPaths=muonChargedDHardReal.sourceRefs.filter(s=>"path" in s).map(s=>(s as {path:string}).path);
muonChargedDHardReal.hintKeys.unitSignatures=["1","MeV"];

const muonChargedDBelowCut = make(
  "electron.input.muon_GF_charged_D_below_cut",
  "Absolute below-cut charged-D muon remainder",
  "Exact local subtraction on a conserving Born domain supplies the finite below-cut radiation and closes the real separator dependence in the specified soft PV convention.",
  "diagnostic", "model", [
    {
      id: "muon_charged_D_fixed_Born_below_cut_v1",
      role: "transform",
      operatorKind: "noncomputable_reference",
      displayLatex: "R_i(d)=\\int_0^d Q_i(w)\\,dw,\\quad w Q_i(w)=D_i(w)-A_i,\\quad R_i(0)=0",
      inputSymbols: ["same_signed_muon_real_four_lepton_amplitude", "exact_physical_me_M_muon_rest_separator", "parent_SM_Born_f_and_spin_average"],
      outputSymbols: ["absolute_below_cut_SM_dimensionless_linear_r_MeV"],
    },
    {
      id: "muon_charged_D_real_separator_cancellation_v1",
      role: "constraint",
      operatorKind: "noncomputable_reference",
      displayLatex: "{d\\over d\\ln d}(\\Sigma_i^{PV}+H_i+R_i)=A_i-D_i+dQ_i(d)=0",
      inputSymbols: ["same_regulator_soft_limit_A0_A1", "resolved_H0_dimensionless_H1_MeV", "absolute_below_cut_SM_dimensionless_linear_r_MeV"],
      outputSymbols: ["specified_soft_PV_and_exact_real_block"],
    },
  ], [
    "The diagnostic uses the same signed source, physical masses, muon rest frame, SM Born denominator and linear r coordinate as the real and soft parents.",
    "The conserving map holds the normalized pair mass fraction, electron angles and pair rest angles fixed. Its full factorized Jacobian is (p*/p_B) span(q)/span(1).",
    "The scaled photon amplitude and algebraic divided differences yield an integrable local subtraction. The uniform endpoint estimate fixes R(0)=0.",
    "Independent original-current traces, two quadrature coordinates, inherited full-minus-eikonal shells and electron-first surface slopes qualify the absolute result and separator cancellation.",
    "The combined block uses muS=M/16 and the inherited photon-mass conversion. Finite nonsoft virtual terms, PV/source matching, electromagnetic electron dipole and induced operators, high-scale conversion and physical GF extraction remain open.",
  ],
);
muonChargedDBelowCut.units = [
  { symbol: "R_below_SM", unit: "1", quantity: "absolute_SM_real_power_remainder_per_alpha_over_pi", dimensionSignature: "1" },
  { symbol: "R_below_linear_r", unit: "MeV", quantity: "absolute_charged_D_real_power_remainder_derivative", dimensionSignature: "energy" },
];
muonChargedDBelowCut.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-below-cut-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-below-cut-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_below_cut_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_below_cut_receipt_v1.json" },
];
muonChargedDBelowCut.equationFamilies = ["electron_neutron_beta_muon_below_cut_v1"];
muonChargedDBelowCut.hintKeys.equationFamilies = ["electron_neutron_beta_muon_below_cut_v1"];
muonChargedDBelowCut.hintKeys.repoPaths = muonChargedDBelowCut.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDBelowCut.hintKeys.unitSignatures = ["1", "MeV"];

const muonChargedDNonsoftVirtual = make(
  "electron.input.muon_GF_charged_D_nonsoft_virtual",
  "Finite nonsoft charged-D muon virtual projection",
  "Exact-mass virtual loops and real radiation form a fixed-order diagnostic with explicit local source and evanescent coordinates.",
  "diagnostic", "model", [
    {
      id: "muon_charged_D_finite_virtual_projection_v1",
      role: "transform",
      operatorKind: "noncomputable_reference",
      displayLatex: "V_i^{\\mathrm{fin}}=\\lim_{\\lambda\\to0}(V_i(\\lambda)-V_i^{\\mathrm{soft,PV}}(\\lambda))",
      inputSymbols: ["same_signed_muon_real_four_lepton_amplitude", "physical_pole_masses", "same_regulator_soft_limit_A0_A1"],
      outputSymbols: ["nonsoft_SM_dimensionless_and_two_linear_r_MeV_interferences"],
    },
    {
      id: "muon_charged_D_virtual_local_UV_coordinate_v1",
      role: "constraint",
      operatorKind: "noncomputable_reference",
      displayLatex: "\\partial_{\\ln\\kappa} V^{\\mathrm{fin}}=2P_{\\mathrm{UV}}",
      inputSymbols: ["ordered_local_UV_pole", "declared_four_dimensional_projection"],
      outputSymbols: ["symbolic_local_source_and_evanescent_completion"],
    },
  ], [
    "The operator uses the signed complete derivative source, exact pole masses, SM Born denominator and symbolic real r. The weak transfer is q-l inside the exchange.",
    "The exchange, two derivative contact bubbles, on-shell field and mass factors, and both interference placements are evaluated separately. The SM current uses the equal-mass charge Ward normalization.",
    "Original-order physical spin amplitudes, 60-digit scalar moments and the massive-photon limit precede the two refined Born integrations.",
    "The muS response cancels against the inherited soft block. The separate UV kappa response is twice the projected local pole.",
    "Finite local source coefficients and evanescent conversion remain symbolic. Electromagnetic electron dipole, high-scale matching and physical GF extraction remain open.",
  ],
);
muonChargedDNonsoftVirtual.units = [
  { symbol: "V_fin_SM", unit: "1", quantity: "finite_SM_virtual_rate_per_alpha_over_pi", dimensionSignature: "1" },
  { symbol: "V_fin_linear_r", unit: "MeV", quantity: "finite_virtual_charged_D_interference_derivative", dimensionSignature: "energy" },
];
muonChargedDNonsoftVirtual.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-nonsoft-virtual-intake-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-nonsoft-virtual-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_nonsoft_virtual_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_nonsoft_virtual_receipt_v1.json" },
];
muonChargedDNonsoftVirtual.equationFamilies = ["electron_neutron_beta_muon_nonsoft_virtual_v1"];
muonChargedDNonsoftVirtual.hintKeys.equationFamilies = ["electron_neutron_beta_muon_nonsoft_virtual_v1"];
muonChargedDNonsoftVirtual.hintKeys.repoPaths = muonChargedDNonsoftVirtual.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDNonsoftVirtual.hintKeys.unitSignatures = ["1", "MeV"];

const muonChargedDLocalConversion = make(
  "electron.input.muon_GF_charged_D_local_conversion",
  "Exact-dimensional local charged-D muon conversion",
  "The local UV numerator and evanescent counterterms define a finite change of subtraction coordinate and a symbolic Wilson response for the muon benchmark.",
  "diagnostic", "model", [
    {
      id: "muon_charged_D_local_NDR_conversion_v1",
      role: "transform",
      operatorKind: "noncomputable_reference",
      displayLatex: "\\Delta V=b_P-V_{\\mathrm{parent,local}},\\quad Z(d)=z+\\epsilon b+O(\\epsilon^2)",
      inputSymbols: ["signed_four_lepton_exact_d_UV_numerator", "declared_NDR_physical_evanescent_basis", "parent_four_dimensional_projection"],
      outputSymbols: ["finite_local_NDR_conversion_SM_and_linear_r"],
    },
    {
      id: "muon_charged_D_evanescent_inverse_Wilson_v1",
      role: "constraint",
      operatorKind: "noncomputable_reference",
      displayLatex: "E'=E+\\epsilon L O,\\quad \\Delta V' = \\Delta V-L^T z_E,\\quad C_P'=C_P+L^T z_E",
      inputSymbols: ["finite_local_NDR_conversion_SM_and_linear_r", "evanescent_pole_and_lift"],
      outputSymbols: ["matched_local_Wilson_response"],
    },
  ], [
    "The real-time open-chain NDR operator uses the inherited signed source, photon-mass soft subtraction, exact pole masses and SM Born normalization.",
    "Exact-dimensional ordered Clifford tensors retain the exchange, two source contacts and field poles. The finite map follows after physical and evanescent pole subtraction.",
    "The physical point controls compare the saved pole, original spin amplitudes, EOM and signed tree. Two refined Born routes give separate SM and linear-r interference responses.",
    "The evanescent lift has an explicit inverse Wilson shift. The pure-pole projection and common-current comparator have declared finite local coordinates.",
    "Independent high-scale Wilsons and measured GF and acceptance responses remain symbolic. Electromagnetic electron dipole and induced operators remain distinct.",
  ],
);
muonChargedDLocalConversion.units = [
  { symbol: "local_SM_response", unit: "1", quantity: "SM_finite_local_rate_per_alpha_over_pi", dimensionSignature: "1" },
  { symbol: "local_linear_r_response", unit: "MeV", quantity: "charged_D_finite_local_rate_derivative", dimensionSignature: "energy" },
];
muonChargedDLocalConversion.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-local-conversion-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-local-conversion-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_local_conversion_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_local_conversion_receipt_v1.json" },
];
muonChargedDLocalConversion.equationFamilies = ["electron_neutron_beta_muon_local_conversion_v1"];
muonChargedDLocalConversion.hintKeys.equationFamilies = ["electron_neutron_beta_muon_local_conversion_v1"];
muonChargedDLocalConversion.hintKeys.repoPaths = muonChargedDLocalConversion.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDLocalConversion.hintKeys.unitSignatures = ["1", "MeV"];

const muonChargedDEWFermionMatching = make(
  "electron.input.muon_GF_charged_D_EW_fermion_matching",
  "Closed-fermion charged-current matching for muon decay",
  "The closed charged-fermion loop gives finite SM and charged-derivative amplitude coefficients in the independent coupling and real W pole coordinate.",
  "diagnostic", "model", [
    {
      id: "muon_charged_D_EW_fermion_hard_v1",
      role: "transform",
      operatorKind: "noncomputable_reference",
      displayLatex: "H_{\\mathrm{SM}}=(\\Re\\Pi_W(M_W^2)-\\Pi_W(0))/M_W^2,\\quad H_D=(\\tfrac12\\Re\\Pi_W(M_W^2)-\\Pi_W(0))/M_W^2",
      inputSymbols: ["signed_Warsaw_CeW", "independent_MSbar_g2", "real_W_pole_mass", "closed_fermion_self_energy"],
      outputSymbols: ["hard_SM_S1_coefficient", "hard_charged_D_coefficient_per_CeW"],
    },
  ], [
    "The leading light-power projection uses independent MSbar g2, the real W pole mass and explicit FJ tadpoles. The Wilson coefficient is symbolic.",
    "Exact-dimensional charged gauge and Goldstone identities, source and field counterterms, and a shared regulated LEFT overlap define the hard class.",
    "The hard class has zero evanescent pole and an identity inverse Wilson transport. The light-QED evanescent compensator belongs to the inherited local conversion.",
    "Bosonic and open-line classes, boxes, direct-QED subtraction for photon-containing graphs, electromagnetic dipoles and induced operators, old-to-NEW transport, and measured GF and acceptance remain symbolic.",
  ],
);
muonChargedDEWFermionMatching.units = [
  { symbol: "relative_hard_amplitude", unit: "1", quantity: "relative_hard_amplitude", dimensionSignature: "1" },
  { symbol: "hard_SM_S1_coefficient", unit: "GeV^-2", quantity: "SM_four_lepton_coefficient", dimensionSignature: "energy^-2" },
  { symbol: "hard_charged_D_coefficient_per_CeW", unit: "GeV^-1", quantity: "derivative_coefficient_per_CeW", dimensionSignature: "energy^-1" },
];
muonChargedDEWFermionMatching.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-fermion-matching-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-fermion-matching-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_fermion_matching_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_fermion_matching_receipt_v1.json" },
];
muonChargedDEWFermionMatching.equationFamilies = ["electron_neutron_beta_muon_ew_fermion_matching_v1"];
muonChargedDEWFermionMatching.hintKeys.equationFamilies = ["electron_neutron_beta_muon_ew_fermion_matching_v1"];
muonChargedDEWFermionMatching.hintKeys.repoPaths = muonChargedDEWFermionMatching.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDEWFermionMatching.hintKeys.unitSignatures = ["1", "GeV^-2", "GeV^-1"];

const muonChargedDEWBosonSlice = make(
  "electron.input.muon_GF_charged_D_EW_boson_slice",
  "Bosonic charged propagator and source in muon decay",
  "The transverse W and covariant source loops give gauge-dependent finite parts and local UV deficits in the independent weak-coupling coordinate.",
  "diagnostic", "model", [{
    id: "muon_charged_D_EW_boson_slice_v4",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "H_D(\\xi)=\\frac{\\Re\\Pi_W(M_W^2,\\xi)/2-\\Pi_W(0,\\xi)}{M_W^2}+S(0,\\xi)",
    inputSymbols: ["signed_Warsaw_CeW", "independent_MSbar_g2", "full_theory_MSbar_alpha", "real_W_pole_mass"],
    outputSymbols: ["diagnostic_bosonic_amplitudes", "residual_local_UV_poles"],
  }], [
    "The real FJ pole is stable across the tested massive gauges. The off-shell finite parts and local UV poles depend on the massive gauge parameter.",
    "The propagator and source photon overlap uses the same regulated light tadpoles in full and effective theory. The external-current and box QED subtraction is separate.",
    "The projected coefficients have zero evanescent pole. Measured GF and the complete matched coefficient remain symbolic pending open vertices, field terms, contacts, boxes and operator transport.",
  ],
);
muonChargedDEWBosonSlice.units = [
  { symbol: "H", unit: "1", quantity: "relative_finite_part", dimensionSignature: "1" },
  { symbol: "SM_S1", unit: "GeV^-2", quantity: "SM_finite_coefficient_part", dimensionSignature: "energy^-2" },
  { symbol: "D_per_CeW", unit: "GeV^-1", quantity: "derivative_finite_coefficient_part_per_CeW", dimensionSignature: "energy^-1" },
];
muonChargedDEWBosonSlice.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-boson-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-boson-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_boson_v4.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_boson_rows_v4.json" },
];
muonChargedDEWBosonSlice.hintKeys.repoPaths = muonChargedDEWBosonSlice.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDEWBosonSlice.hintKeys.unitSignatures = ["1", "GeV^-2", "GeV^-1"];

const muonOrdinaryEWCurrent = make(
  "electron.input.muon_GF_ordinary_EW_current",
  "Ordinary electroweak charged currents for muon decay",
  "The two ordinary lepton-current ends supply the SM contribution. Only the muon current supplies the ordinary part of the charged derivative amplitude.",
  "diagnostic", "model", [{
    id: "muon_ordinary_EW_current_v1",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "(H_{\\mathrm{SM}},H_D)_{\\mathrm{ordinary}}=(2H_{\\mathrm{current}},H_{\\mathrm{current}})",
    inputSymbols: ["independent_MSbar_g2", "full_theory_MSbar_alpha", "real_W_pole_mass", "signed_muon_four_lepton_basis"],
    outputSymbols: ["ordinary_SM_S1", "ordinary_D_per_CeW", "remaining_gauge_and_UV_ledger"],
  }], [
    "The charged and neutrino fields and ordinary WZ and W-photon vertices are evaluated at leading hard light power in the independent weak-coupling coordinate.",
    "Physical lepton masses enter the common QED field subtraction. The photon contact overlap and the intercurrent QED exchange have separate diagram membership.",
    "The source-specific terms and ordered boxes remain symbolic. The isolated class and its partial sum with the bosonic slice retain finite gauge dependence.",
  ],
);
muonOrdinaryEWCurrent.units = [
  { symbol: "H_current", unit: "1", quantity: "relative_ordinary_hard_amplitude", dimensionSignature: "1" },
  { symbol: "ordinary_SM_S1", unit: "GeV^-2", quantity: "ordinary_SM_coefficient", dimensionSignature: "energy^-2" },
  { symbol: "ordinary_D_per_CeW", unit: "GeV^-1", quantity: "ordinary_derivative_coefficient_per_CeW", dimensionSignature: "energy^-1" },
];
muonOrdinaryEWCurrent.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-ordinary-current-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-ordinary-current-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_ordinary_current_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_ordinary_current_receipt_v1.json" },
];
muonOrdinaryEWCurrent.hintKeys.repoPaths = muonOrdinaryEWCurrent.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonOrdinaryEWCurrent.hintKeys.unitSignatures = ["1", "GeV^-2", "GeV^-1"];

const muonSMEWBoxClosure = make(
  "electron.input.muon_GF_SM_EW_box_closure",
  "Ordered SM electroweak boxes and hard muon amplitude",
  "The WZ and W-photon boxes complete the leading SM hard amplitude in the pure-pole four-lepton coordinate.",
  "diagnostic", "model", [{
    id: "muon_SM_EW_box_closure_v3",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "H_{\\mathrm{SM}}=H_{\\mathrm{fermion}}+H_{\\mathrm{boson}}+2H_{\\mathrm{current}}+H_{\\mathrm{box}}^{E_0}",
    inputSymbols: ["independent_MSbar_g2", "real_W_pole_mass", "pure_pole_SM_four_lepton_basis"],
    outputSymbols: ["SM_box_S1_and_E0", "combined_SM_hard_S1"],
  }], [
    "The WZ and W-photon box uses the identical direct-QED exchange in the low-energy expansion. Its physical and evanescent poles cancel after the declared subtraction.",
    "The archived SM box is an overlapping calculation in an evanescent basis shifted by minus two epsilon times S1.",
    "Gauge closure covers the leading SM hard amplitude in the tested linear gauges. Charged-D boxes, eW proper vertices and contacts, physical GF and the rate remain symbolic.",
  ],
);
muonSMEWBoxClosure.units = [
  { symbol: "H_SM", unit: "1", quantity: "relative_SM_hard_amplitude", dimensionSignature: "1" },
  { symbol: "SM_S1", unit: "GeV^-2", quantity: "SM_four_lepton_coefficient", dimensionSignature: "energy^-2" },
];
muonSMEWBoxClosure.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-sm-box-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-sm-box-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_sm_box_v3.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_sm_box_receipt_v3.json" },
];
muonSMEWBoxClosure.hintKeys.repoPaths = muonSMEWBoxClosure.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonSMEWBoxClosure.hintKeys.unitSignatures = ["1", "GeV^-2"];

const muonChargedDEWBox = make(
  "electron.input.muon_GF_charged_D_EW_boxes",
  "Ordered dipole electroweak boxes for muon decay",
  "The charged and fixed neutral components of the Warsaw source give distinct ordered box tensors and common low-energy photon terms.",
  "diagnostic", "model", [{
    id: "muon_charged_D_EW_box_v3",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "\\mathbf C_{\\mathrm{box}}=\\mathbf C_{WZ}+\\left[\\mathbf C_{W\\gamma}-\\mathbf C_{\\mathrm{LEFT}}^{\\mathrm{local}+\\mathrm{bilocal}}\\right]",
    inputSymbols: ["signed_Warsaw_CeW", "ordered_four_lepton_basis", "independent_MSbar_g2", "real_W_pole_mass"],
    outputSymbols: ["box_finite_and_pole_vector", "box_evanescent_lift", "remaining_dipole_gauge_ledger"],
  }], [
    "The fixed neutral CeW component supplies a separate electron dipole and Fermi product in the photon overlap.",
    "The exact-dimensional tensor keeps first light momentum and mass insertions through the pole expansion and then applies the on-shell EOM quotient.",
    "Proper eW vertices, non-Abelian and scalar source contacts, complete source mixing, measured GF and rates remain symbolic.",
  ],
);
muonChargedDEWBox.units = [
  { symbol: "box_vector_relative_to_CD", unit: "1", quantity: "relative_derivative_and_mass_coefficients", dimensionSignature: "1" },
  { symbol: "CD", unit: "GeV^-3", quantity: "dimension_seven_four_lepton_coefficient", dimensionSignature: "energy^-3" },
];
muonChargedDEWBox.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-d-box-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-d-box-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_d_box_v3.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_d_box_receipt_v3.json" },
];
muonChargedDEWBox.hintKeys.repoPaths = muonChargedDEWBox.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedDEWBox.hintKeys.unitSignatures = ["1", "GeV^-3"];

const muonPauliTriangleAndFields = make(
  "electron.input.muon_GF_internal_Pauli_and_source_fields",
  "Internal Pauli triangle and ordinary source fields for muon decay",
  "The proper internal Z Pauli triangle and the ordinary fields on the dipole end supply ordered finite and pole coefficients at first light power.",
  "diagnostic", "model", [{
    id: "muon_internal_Pauli_triangle_and_source_fields_v1",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "\\delta\\mathbf C_D=\\delta\\mathbf C_{Z\\,\\mathrm{Pauli}}+\\frac{\\delta Z_{e_R}+\\delta Z_{\\nu_L}}{2}\\,\\mathbf C_D^{(0)}",
    inputSymbols: ["signed_Warsaw_CeW", "pure_pole_four_lepton_basis", "independent_MSbar_g2", "real_W_pole_mass"],
    outputSymbols: ["ordered_triangle_and_field_vector", "remaining_dipole_gauge_and_UV_terms"],
  }], [
    "The neutral Pauli electron mass numerator gives a finite rational term after the exact-dimensional pole expansion.",
    "The ordinary electron photon residue cancels with its common low-energy counterpart. The proper photon triangle has zero neutrino charge.",
    "The proper charged eW current, non-Abelian and scalar contacts, Pauli-induced pole fields and operator mixing remain separate.",
  ],
);
muonPauliTriangleAndFields.units = [
  { symbol: "source_vector_relative_to_CD", unit: "1", quantity: "relative_derivative_and_mass_coefficients", dimensionSignature: "1" },
  { symbol: "CD", unit: "GeV^-3", quantity: "dimension_seven_four_lepton_coefficient", dimensionSignature: "energy^-3" },
];
muonPauliTriangleAndFields.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-pauli-triangle-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-pauli-triangle-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_pauli_triangle_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_pauli_triangle_receipt_v1.json" },
];
muonPauliTriangleAndFields.hintKeys.repoPaths = muonPauliTriangleAndFields.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonPauliTriangleAndFields.hintKeys.unitSignatures = ["1", "GeV^-3"];

const muonChargedEWProperVertex = make(
  "electron.input.muon_GF_charged_eW_proper_vertex",
  "Proper charged eW vertex and scalar partners for muon decay",
  "Neutral exchange, vector triples and the retained scalar partners give the proper charged-source vertex coefficients at first light power.",
  "diagnostic", "model", [{
    id: "muon_charged_eW_proper_vertex_v1",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "\\delta\\mathbf C_D^{\\mathrm{proper}}=\\delta\\mathbf C_{Z\\,\\mathrm{exchange}}+\\delta\\mathbf C_{\\mathrm{vector\\,triple}}+\\delta\\mathbf C_{\\mathrm{scalar}}",
    inputSymbols: ["signed_Warsaw_CeW", "pure_pole_four_lepton_basis", "independent_MSbar_g2", "real_W_pole_mass"],
    outputSymbols: ["proper_vertex_finite_and_pole_vector", "remaining_source_gauge_and_UV_terms"],
  }], [
    "The actual loop-routed Pauli and ordinary-vector momenta enter the derivative numerator and shifted propagator before exact-dimensional integration.",
    "The external-W scalar triples and the external charged-Goldstone exchange supply first light-mass terms. The common photon contact overlap vanishes at the retained hard power.",
    "Non-Abelian and scalar source contacts, Pauli-induced fields, operator mixing and physical input and rate transport remain symbolic.",
  ],
);
muonChargedEWProperVertex.units = [
  { symbol: "proper_vertex_vector_relative_to_CD", unit: "1", quantity: "relative_derivative_and_mass_coefficients", dimensionSignature: "1" },
  { symbol: "CD", unit: "GeV^-3", quantity: "dimension_seven_four_lepton_coefficient", dimensionSignature: "energy^-3" },
];
muonChargedEWProperVertex.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-charged-vertex-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-charged-vertex-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_charged_vertex_v1.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_charged_vertex_receipt_v1.json" },
];
muonChargedEWProperVertex.hintKeys.repoPaths = muonChargedEWProperVertex.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonChargedEWProperVertex.hintKeys.unitSignatures = ["1", "GeV^-3"];

const muonNonAbelianEWContacts = make(
  "electron.input.muon_GF_nonAbelian_eW_source_contacts",
  "Non-Abelian charged eW source contacts in muon decay",
  "The external-W source contact and the two-vector muon-line contacts give distinct finite terms and local photon overlaps.",
  "diagnostic", "model", [{
    id: "muon_nonAbelian_eW_source_contacts_v2",
    role: "transform",
    operatorKind: "noncomputable_reference",
    displayLatex: "\\delta\\mathbf C_D^{\\mathrm{contact}}=\\delta\\mathbf C_D^{W\\,\\mathrm{at\\,source}}+\\delta\\mathbf C_D^{\\mathrm{two\\,vectors}}",
    inputSymbols: ["signed_Warsaw_CeW", "pure_pole_four_lepton_basis", "independent_MSbar_g2", "real_W_pole_mass"],
    outputSymbols: ["contact_finite_and_pole_vector", "contact_LEFT_evanescent_lift", "remaining_source_gauge_and_UV_terms"],
  }], [
    "The open electron photon bubble is common to full and effective theory. The two-vector muon contact leaves a hard region with a separate local LEFT pole.",
    "The shifted charged-vector numerator and denominator are expanded before exact-dimensional projection. Contact Ward contractions and the photon sign are checked separately.",
    "Scalar source contacts, Pauli-induced fields, operator mixing, physical GF and rate transport remain symbolic.",
  ],
);
muonNonAbelianEWContacts.units = [
  { symbol: "contact_vector_relative_to_CD", unit: "1", quantity: "relative_derivative_and_mass_coefficients", dimensionSignature: "1" },
  { symbol: "CD", unit: "GeV^-3", quantity: "dimension_seven_four_lepton_coefficient", dimensionSignature: "energy^-3" },
];
muonNonAbelianEWContacts.sourceRefs = [
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-nonabelian-contact-protocol-2026-11-05.md" },
  { kind: "doc", path: "docs/research/electron-neutron-beta-muon-ew-nonabelian-contact-result-2026-11-05.md" },
  { kind: "repo_module", path: "scripts/research/electron_neutron_beta_muon_ew_nonabelian_contact_v2.py" },
  { kind: "artifact", path: "scripts/research/data/electron_neutron_beta_muon_ew_nonabelian_contact_receipt_v2.json" },
];
muonNonAbelianEWContacts.hintKeys.repoPaths = muonNonAbelianEWContacts.sourceRefs.filter(s => "path" in s).map(s => (s as { path: string }).path);
muonNonAbelianEWContacts.hintKeys.unitSignatures = ["1", "GeV^-3"];

export const ELECTRON_NEUTRON_BETA_BADGES: TheoryBadgeV1[] = [
  muonNonAbelianEWContacts,
  muonChargedEWProperVertex,
  muonPauliTriangleAndFields,
  muonChargedDEWBox,
  muonSMEWBoxClosure,
  muonOrdinaryEWCurrent,
  muonChargedDEWBosonSlice,
  muonChargedDEWFermionMatching,
  muonChargedDLocalConversion,
  muonChargedDNonsoftVirtual,
  muonChargedDBelowCut,
  muonChargedDHardReal,
  muonChargedDSoftIR,
  muonChargedDRealPhoton,
  radiativePhotonLegInventory,
  radiativeGenericClosedVP,
  radiativeDressedAmputation,
  radiativeQEDSelfVertex,
  radiativeExternalEmissionSubset,
  radiativeFullProperSubset,
  radiativeProperQuarkCurrent,
  radiativeElectronDownExchange,
  radiativeContactOrderMap,
  radiativeElectronUpExchange,
  radiativeContactCurrent,
  finiteLongitudinalTriangles,
  finiteLongitudinalContacts,
  finitePartonicTriangles,
  finitePartonicContact,
  threeEnergyInclusiveBorn,
  centralCommonInclusiveBorn,
  exactRecoilRealExternal,
  fullSoftBornVirtualJoin,
  jointReferenceContour,
  finiteEpSubtraction,
  elasticLowLocalJoin,
  elasticFiniteSoftContour,
  elasticPoleWindow,
  elasticBornConvention,
  localHardJetBasis,
  localJetQuotientCoverage,
  quarkOPESubtraction,
  quarkOPEFiniteMap,
  transitionTensorMatching,
  hadronicSourceCompleteness,
  recoilRemainderOrderAudit,
  treeInputNonlocalQuotient,
  finiteLocalSpectralQuotient,
  pointStaticVirtualScheme,
  sameModelVirtualRealJoin,
  outerRealAmplitudes,
  outerRealResponse,
  wardConstrainedInput,
  finiteQ2PartialInput,
  pureQCDCurrentDictionary,
  independentChargeInventory,
  sameSchemeOneNucleon,
  conditionalNEWOneBody,
  newTeVSourceBoundary,
  newTeVLowSourceChain,
  q5MassDictionary,
  q5AffineFlow,
  lightQuarkScalarCompletion,
  lightQuarkSpurionTarget,
  lightQuarkUpTensor,
  canonicalFirstMeMixing,
  canonicalFirstMeHard,
  firstElectronMassSource,
  electronMassBilocalSource,
  muonDirectGFInput,
  jointMuonVudInputs,
  sameOrderAmplitudeInventory,
  smMuonHardInput,
  superallowedInputResponse,
  idealFermiCalibration,
  finiteGOpenFlavor,
  openFlavorYukawaSource,
  closedInputRegionProvenance,
  closedInputBottomMass,
  independentCeBCharged,
  boundedEWSourceMatrix,
  chargedBilocalSoft,
  chargedGaugeFinite,
  chargedSourceUVReconciliation,
  chargedOpenAudit,
  bosonicWTwoPoint,
  bosonicChargedProjection,
  chargedEWInput,
  chargedEWFermion,
  chargedEWHard,
  genuineDerivativeEV,
  finiteMassEV,
  chargedQCD,
  chargedPhotonBasis,
  chargedUV,
  vectorPrecision,
  chargeAdmission,
  lowEnergy,
  radiative,
  make("electron.weak.neutron_beta_tree_benchmark", "Free-neutron SM and direct leptonic-dipole benchmark",
    "A spin-resolved covariant constant-form-factor amplitude yields a finite-mass electron spectrum, total tree rate and electron-direction asymmetry relative to neutron spin, with independent real 1 TeV eW/eB response columns.",
    "diagnostic", "model", [
      { id: "neutron_beta_spin_resolved_amplitude_v1", role: "transform", operatorKind: "noncomputable_reference",
        displayLatex: "\\mathcal M=\\sqrt2G_FV_{ud}J_\\mu\\bar u_e[\\gamma^\\mu P_L+r\\,i\\sigma^{\\rho\\mu}q_\\rho P_L]v_{\\bar\\nu}",
        computableExpression: null, inputSymbols: ["GF", "Vud", "gA", "f2", "mn", "mp", "me", "kappaW_1TeV", "kappaB_1TeV"],
        outputSymbols: ["Gamma_n_tree_sMinus1", "dGamma_dEe", "A_beta_Ee"] },
      { id: "neutron_beta_polarized_angular_observable_v1", role: "definition", operatorKind: "noncomputable_reference",
        displayLatex: "\\frac{d\\Gamma}{dE_ed\\Omega_e}=\\frac{1}{4\\pi}\\frac{d\\Gamma}{dE_e}[1+P_n A_\\beta(E_e)\\beta_e\\cos\\theta_e]",
        computableExpression: null, inputSymbols: ["Ee_MeV", "P_n", "theta_e", "beta_e", "dGamma_dEe", "A_beta_Ee"],
        outputSymbols: ["polarized_differential_rate"] },
    ], [
      "Neutron rest frame; neutrino mass zero, electron mass retained; exact three-body phase space and constant f1=1, gA=1.2711 from lattice, CVC f2=3.70589010463.",
      "The positive Warsaw action uses q=pn-pp=pe+k, sigma=i[gamma,gamma]/2, metric +---, and a direct W- leptonic i sigma^{rho mu}q_rho P_L insertion.",
      "The versioned Python operator performs the spin and phase-space calculation; this is not a scalar calculator or a backend runtime endpoint.",
      "The archived signed-probe SMEFT eW coefficients and electron a_e slopes have common real Warsaw 1 TeV coordinates; the beta column is a direct-tree partial prediction, not full scheme-consistent matching.",
      "Weak magnetism is a one-nucleon hadronic CVC form factor; no solar two-body L1T enters the direct leptonic insertion.",
      "Radiative/Coulomb terms, induced operators, charged-sector running and EW input shifts remain absent; higher recoil terms are partial. No neutron observable or solar residual sets an input.",
    ]),
  make("electron.weak.neutron_beta_mass_sector_controls", "Beta-decay mass, charge and spin-sector controls",
    "Sourced masses allow neutron, pp and pep conversion but forbid free-proton beta-plus decay and both deuteron beta breakups; number-conserving magnetic precession cannot create their final particles.",
    "diagnostic", "derived_relation", [
      { id: "neutron_beta_Q_and_endpoint_v1", role: "definition", operatorKind: "noncomputable_reference",
        displayLatex: "Q_n=m_n-m_p-m_e,\\quad E_{e,max}=(m_n^2-m_p^2+m_e^2)/(2m_n)",
        computableExpression: null, inputSymbols: ["mn", "mp", "me"], outputSymbols: ["Q_n_MeV", "Ee_max_MeV"] },
      { id: "neutron_beta_charge_and_conversion_control_v1", role: "constraint", operatorKind: "noncomputable_reference",
        displayLatex: "[Q,a_p^\\dagger a_e^\\dagger b_\\nu^\\dagger a_n]=0,\\quad [N_n,H_{mag}]=0",
        computableExpression: null, inputSymbols: ["Q", "N_n", "H_mag", "H_CC"], outputSymbols: ["charge_sector_control"] },
    ], [
      "Q denotes the central rest-energy difference in MeV. Exact electron/neutrino endpoints and incident-particle lab thresholds require their separate kinematic formulas.",
      "The five-mode CAR replay checks commutators and precession-only zero conversion structurally; its illustrative finite-time probability is not a measured or calculated physical decay rate.",
      "Right-helicity massless antineutrino selection and finite-mass electron chirality mixing are kept before final spin sums; angular distributions rotate while the vacuum integrated rate is invariant.",
      "The flat 5D overlap integral of two flat fermion zero modes and an excited cosine gauge mode vanishes; no changed boundary/profile data are supplied.",
    ]),
  make("research.electron_neutron_beta_geometric_origin_gate", "Geometric origin of beta conversion remains open",
    "The diagnostic calculation assumes the SM charged current. A common-spinor construction must still supply a charge-conserving transition Hamiltonian, changing-particle-number state space and independently fixed couplings before it can explain weak decay.",
    "blocked", "diagnostic_gate", [
      { id: "neutron_beta_geometric_origin_gate_v1", role: "gate", operatorKind: "gate_status",
        displayLatex: "G_{origin}=G_{states}\\land G_{transition}\\land G_{couplings}\\land G_{matching}\\land G_{independent\\ test}",
        computableExpression: null, inputSymbols: ["state_space_receipt", "transition_hamiltonian_receipt", "coupling_prediction_receipt", "complete_matching_receipt", "heldout_test_receipt"],
        outputSymbols: ["neutron_beta_geometric_origin_status"] },
    ], [
      "Identical electron charge supports a common field representation, not one literal worldline. Changing particle content and many-electron antisymmetry still require a state-space construction.",
      "Neither electron electromagnetic magnetism, spin precession nor a decreasing spin overlap supplies a neutron-to-proton/electron/antineutrino creation vertex.",
      "Free cutoff coefficients in kappa_i=k_i/(pi R Lambda5^3) leave R unidentified, and transport from the cutoff to 1 TeV is missing.",
      "No pp/pep Jacobian row, physical certification, geometric weak-coupling prediction or completed empirical test is supplied.",
    ]),
];

const edge = (id: string, from: string, to: string, relation: TheoryBadgeEdgeV1["relation"], label: string): TheoryBadgeEdgeV1 => ({
  id, from, to, relation, label,
  claimBoundaryNote: "Diagnostic direct-tree calculation only; no complete matching, physical certification or geometric-origin inference follows.",
});
export const ELECTRON_NEUTRON_BETA_EDGES: TheoryBadgeEdgeV1[] = [
  {
    id: "muon_proper_vertex_sets_nonAbelian_contact_ledger",
    from: muonChargedEWProperVertex.id,
    to: muonNonAbelianEWContacts.id,
    relation: "requires",
    label: "The prior charged-vertex packet fixes the operator and input coordinates for the comparison.",
    claimBoundaryNote: "The two contact families are computed before comparison with the gauge and pole residuals.",
  },
  {
    id: "archived_open_contact_algebra_documents_muon_overlap",
    from: chargedOpenAudit.id,
    to: muonNonAbelianEWContacts.id,
    relation: "documents",
    label: "The earlier massless algebra supplies a contraction check for the single-line contact.",
    claimBoundaryNote: "The retained ordered coefficients and regulated muon contact are evaluated directly.",
  },
  {
    id: "muon_Pauli_fields_set_proper_vertex_comparison_ledger",
    from: muonPauliTriangleAndFields.id,
    to: muonChargedEWProperVertex.id,
    relation: "requires",
    label: "The earlier source subset fixes the current coordinate and comparison ledger.",
    claimBoundaryNote: "The charged vertex is evaluated separately from the internal Pauli triangle and ordinary field terms.",
  },
  {
    id: "archived_open_vertices_document_massless_tensor_overlap",
    from: chargedOpenAudit.id,
    to: muonChargedEWProperVertex.id,
    relation: "documents",
    label: "The archived massless gauge vertex algebra checks the corresponding projected tensor.",
    claimBoundaryNote: "The current ordered mass coefficients and finite integrals are computed directly.",
  },
  {
    id: "dipole_boxes_set_internal_Pauli_comparison_ledger",
    from: muonChargedDEWBox.id,
    to: muonPauliTriangleAndFields.id,
    relation: "requires",
    label: "The box packet fixes the operator coordinate and the comparison ledger.",
    claimBoundaryNote: "The proper triangle and external fields are evaluated separately from the box amplitude.",
  },
  {
    id: "archived_Pauli_UV_documents_massless_overlap",
    from: chargedSourceUVReconciliation.id,
    to: muonPauliTriangleAndFields.id,
    relation: "documents",
    label: "The earlier massless projected algebra checks the overlap of the internal Pauli topology.",
    claimBoundaryNote: "The current packet retains the original massive muon slots and reevaluates the integrals.",
  },
  ...[muonOrdinaryEWCurrent, muonChargedDLocalConversion].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_muon_dipole_boxes`,
    from: parent.id,
    to: muonChargedDEWBox.id,
    relation: "requires",
    label: "The prior partial ledger and exact local basis constrain the comparison and subtraction.",
    claimBoundaryNote: "The new box coefficients are evaluated before comparison with the remaining ledger.",
  })),
  {
    id: "SM_box_closure_documents_separate_dipole_box_membership",
    from: muonSMEWBoxClosure.id,
    to: muonChargedDEWBox.id,
    relation: "documents",
    label: "The ordered SM box closure shares the input and regulator conventions.",
    claimBoundaryNote: "The source numerators and low-energy insertions are evaluated separately.",
  },
  ...[muonOrdinaryEWCurrent, muonChargedDEWFermionMatching, muonChargedDLocalConversion].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_muon_SM_box_closure`,
    from: parent.id,
    to: muonSMEWBoxClosure.id,
    relation: "requires",
    label: "The authenticated amplitude classes and pure-pole local basis fix the assembly and ordered subtraction.",
    claimBoundaryNote: "The closure is limited to the SM hard amplitude at the retained light order.",
  })),
  {
    id: "archived_SM_box_documents_evanescent_overlap",
    from: smMuonHardInput.id,
    to: muonSMEWBoxClosure.id,
    relation: "documents",
    label: "The archive contains the same box diagrams with a different evanescent basis.",
    claimBoundaryNote: "The current coefficient is evaluated directly in E0. The archived value has overlapping membership.",
  },
  {
    id: "muon_bosonic_slice_sets_ordinary_current_ledger",
    from: muonChargedDEWBosonSlice.id,
    to: muonOrdinaryEWCurrent.id,
    relation: "requires",
    label: "The same input coordinate fixes the open-current projection and the prior residual supplies the comparison ledger.",
    claimBoundaryNote: "The new current integrals are evaluated independently. The comparison retains the source and box deficits.",
  },
  {
    id: "muon_closed_fermion_coordinate_constrains_boson_slice",
    from: muonChargedDEWFermionMatching.id,
    to: muonChargedDEWBosonSlice.id,
    relation: "requires",
    label: "The parent fixes the independent coupling, real W pole and ordered source slots.",
    claimBoundaryNote: "The connection shares the action and coordinate. The bosonic slice is evaluated separately.",
  },
  {
    id: "bosonic_tensor_operator_supplies_direct_muon_slice",
    from: bosonicWTwoPoint.id,
    to: muonChargedDEWBosonSlice.id,
    relation: "requires",
    label: "The charged gauge and scalar tensor operator is evaluated with the independent muon inputs.",
    claimBoundaryNote: "The diagram operator transfers. The earlier input-scheme numerical amplitudes are separate.",
  },
  ...[muonChargedDLocalConversion, muonDirectGFInput].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_muon_EW_fermion_matching`,
    from: parent.id,
    to: muonChargedDEWFermionMatching.id,
    relation: "requires",
    label: "The signed muon tree and the exact-dimensional local coordinate fix the hard amplitude projection and its coefficient slots.",
    claimBoundaryNote: "One charged closed-fermion class in the independent coupling coordinate.",
  })),
  ...[chargedEWFermion, smMuonHardInput].map((reference): TheoryBadgeEdgeV1 => ({
    id: `${reference.id}_documents_overlap_with_muon_EW_fermion_matching`,
    from: reference.id,
    to: muonChargedDEWFermionMatching.id,
    relation: "documents",
    label: "The earlier calculation contains an overlapping class in its own input and amplitude convention.",
    claimBoundaryNote: "Overlap documentation only. The current coefficients come from a direct muon amplitude calculation.",
  })),
  ...[muonChargedDNonsoftVirtual, muonChargedDBelowCut, muonDirectGFInput].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_muon_local_conversion`,
    from: parent.id,
    to: muonChargedDLocalConversion.id,
    relation: "requires",
    label: "The original ordered currents and pole masses fix the local conversion. The qualified joined parent fixes the rate normalization and inherited soft convention.",
    claimBoundaryNote: "The finite conversion and response map leave the physical high-scale Wilson and measured-input terms symbolic.",
  })),
  ...[muonChargedDRealPhoton, muonChargedDSoftIR, muonChargedDBelowCut, muonDirectGFInput].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_muon_nonsoft_virtual`,
    from: parent.id,
    to: muonChargedDNonsoftVirtual.id,
    relation: "requires",
    label: "The real and virtual operators share the signed derivative source, physical pole masses and Born normalization. The inherited photon-mass conversion fixes the soft subtraction.",
    claimBoundaryNote: "The computed nonlocal projection admits symbolic local and evanescent completion. The physical input and other operator dependencies remain open.",
  })),
  ...[muonChargedDRealPhoton, muonChargedDSoftIR, muonChargedDHardReal, muonDirectGFInput].map((parent): TheoryBadgeEdgeV1 => ({
    id: `${parent.id}_constrains_absolute_muon_below_cut`,
    from: parent.id,
    to: muonChargedDBelowCut.id,
    relation: "requires",
    label: "The conserving map and local subtraction use the same signed amplitude, exact masses, Born normalization and soft convention. Resolved shells provide an independent comparison.",
    claimBoundaryNote: "The joined diagnostic has real separator closure in the specified PV convention. The finite virtual, source and physical GF dependencies remain open.",
  })),
  ...[muonChargedDRealPhoton,muonChargedDSoftIR,muonDirectGFInput,jointMuonVudInputs].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_constrains_resolved_muon_hard_real`,from:parent.id,to:muonChargedDHardReal.id,relation:"requires",
    label:"The exact trace/phase operator consumes the same signed source, physical masses, muon-rest frame and Born normalization; the same-regulator limit supplies the bounded soft-shell reference.",
    claimBoundaryNote:"Only resolved hard real and full-minus-eikonal shell differences are supplied. Absolute below-cut, nonsoft virtual/source/input terms and physical GF/W/B remain open; Delta is not an IR mass.",
  })),
  ...[muonChargedDRealPhoton,muonDirectGFInput,jointMuonVudInputs].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_constrains_same_regulator_muon_soft_IR_gate`,from:parent.id,to:muonChargedDSoftIR.id,relation:"requires",
    label:"The versioned virtual-loop, real-regulator conversion and two-interference operator consumes the same signed source, masses, Born weights and input-normalization constraints.",
    claimBoundaryNote:"Only soft singularities cancel. Finite hard/source terms, electromagnetic dipole and full physical GF/W/B input response remain open; an energy cut is not an IR mass without conversion.",
  })),
  {id:"signed_muon_Born_source_supplies_charged_D_real_photon_and_soft_reference",from:muonDirectGFInput.id,to:muonChargedDRealPhoton.id,relation:"requires",
    label:"The same signed four-lepton source, exact masses, local Born amplitude and stored weights feed the versioned gauging/soft operator.",
    claimBoundaryNote:"Only a bounded real charged-D and leading soft-log class; no electromagnetic dipole, virtual-real or inclusive GF completion is inferred."},
  {id:"joint_GF_input_policy_constrains_partial_muon_real_photon_interpretation",from:jointMuonVudInputs.id,to:muonChargedDRealPhoton.id,relation:"requires",
    label:"Shared normalization and source/input order constrain interpretation of the partial real coefficients without filling the unknown full muon input row.",
    claimBoundaryNote:"A partial real block does not replace Rmu_W/B or the actual superallowed response, and the SM hard remainder is not a dipole multiplier."},
  ...[radiativeGenericClosedVP,radiativeDressedAmputation,chargedPhotonBasis].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_supplies_complete_photon_leg_inventory_and_coordinate_map`,from:parent.id,to:radiativePhotonLegInventory.id,relation:"requires",
    label:"The explicit versioned H=D G and charged/photon inverse-jet maps connect same-action Pi, four tree currents, open Green functions and source coordinates.",
    claimBoundaryNote:"Only a conditional same-coordinate single generic species map is admitted; no physical species sum, finite measured inputs, LSZ/EW/hadronic or full BRST completion.",
  })),
  ...[radiativeDressedAmputation,finitePartonicContact,chargedPhotonBasis].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_constrains_generic_closed_Dirac_source_channel`,from:parent.id,to:radiativeGenericClosedVP.id,relation:"requires",
    label:"Authenticated same-action source current, MSbar normalization and photon conventions feed the versioned unreduced tensor/source contraction; generic species inputs remain independent.",
    claimBoundaryNote:"The parent supplies conventions and B0, not a numerical species sum. This block is separate from the open-fermion assembly and does not close finite inputs, quantum BRST or physical matching.",
  })),
  ...[radiativeQEDSelfVertex,radiativeExternalEmissionSubset,radiativeFullProperSubset,quarkOPEFiniteMap,chargedPhotonBasis].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_supplies_consistent_dressed_open_fermion_amputation`,from:parent.id,to:radiativeDressedAmputation.id,relation:"requires",
    label:"Authenticated same-coordinate weak kernels, ordinary self/vertex functions and tree source data feed an exact first-order connected/amputation expansion.",
    claimBoundaryNote:"The connected identity is limited to the declared open-fermion sector; photon/input/closedVP, full BRST and physical matching are separate gates.",
  })),
  ...[radiativeExternalEmissionSubset,finitePartonicContact,chargedUV,chargedPhotonBasis].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_constrains_ordinary_QED_self_vertex_building_block`,from:parent.id,to:radiativeQEDSelfVertex.id,relation:"requires",
    label:"The same action, state, MS/source and tree-kernel conventions constrain independently integrated self/vertex functions and their oriented EOM factors.",
    claimBoundaryNote:"A fermion Ward building block and three partial tree dressing pairs do not close full leg/input, closedVP, connected/quantum BRST or physical matching.",
  })),
  ...[radiativeFullProperSubset,finitePartonicContact,finitePartonicTriangles,finiteLongitudinalContacts,finiteLongitudinalTriangles,quarkOPEFiniteMap].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_constrains_external18_kernel_EOM_subset`,from:parent.id,to:radiativeExternalEmissionSubset.id,relation:"requires",
    label:"Same-action/state/source kernels and the qualified proper12 operator supply a bounded external-emission join with independently checked propagator/EOM factors.",
    claimBoundaryNote:"The off-shell kernel30 contraction equals explicit EOM terms; uncomputed self-energy/input/closedVP sectors and physical matching are not zero or closed.",
  })),
  ...[radiativeContactOrderMap,radiativeElectronUpExchange,radiativeElectronDownExchange,radiativeProperQuarkCurrent].map((parent):TheoryBadgeEdgeV1=>({
    id:`${parent.id}_supplies_single_multiplicity_full12_proper_current`,from:parent.id,to:radiativeFullProperSubset.id,relation:"requires",
    label:"Authenticated action-order current, rank/Laurent/source conventions and numerical matrices supply exactly three of twelve accepted seeds.",
    claimBoundaryNote:"Only corrected contacts enter; no historical totals or old arrays are extra diagrams. New full12 assembly does not promote connected or physical authority.",
  })),
  {id:"independent_fourpoint_action_UV_constrains_full12_proper_pole",from:quarkOPEFiniteMap.id,to:radiativeFullProperSubset.id,relation:"requires",
    label:"A new action-UV contraction and six-sector shifted operator compare independent fourpoint poles, finite tensors and common source coordinates.",
    claimBoundaryNote:"The d4 pole equality is not equality of d-dependent finite continuations; no scalar payload or physical source coefficient is inferred."},
  {id:"proper_fourpoint_supplies_independent_quark_radiative_comparison",from:finitePartonicTriangles.id,to:radiativeProperQuarkCurrent.id,relation:"requires",
    label:"Fresh generic shifted proper-quark fourpoints use the same action's loop-independent source after the actual U/D/S currents are calculated.",
    claimBoundaryNote:"No fourpoint/UV/longitudinal reconstruction supplies transverse current tensors or physical coefficients."},
  {id:"proper_longitudinal_scheme_constrains_source_only_radiative_UV",from:finiteLongitudinalTriangles.id,to:radiativeProperQuarkCurrent.id,relation:"requires",
    label:"The proper quark loop has source-only dimensional UV and UV-finite U/D insertions, independently derived rather than copied rank6 exchange poles.",
    claimBoundaryNote:"Zero insertion poles never establish zero finite currents; all transverse/EOM/mass data remain retained."},
  {id:"EV_source_dictionary_constrains_proper_quark_current_counterterm",from:quarkOPEFiniteMap.id,to:radiativeProperQuarkCurrent.id,relation:"requires",
    label:"Exact d/EV/source processing precedes P4 for the sole source counterterm and preserves zero UV insertion rows without an extra loop.",
    claimBoundaryNote:"Same-scheme conditional identities do not supply EW/LSZ/hadronic/input matching or a neutron observable."},
  {id:"qualified_ed_packet_documents_proper_quark_resource_endpoint_method",from:radiativeElectronDownExchange.id,to:radiativeProperQuarkCurrent.id,relation:"documents",
    label:"Endpoint/phase and pre-import/runtime resource discipline is reused while proper-quark numerator signs and source transfer are independently derived.",
    claimBoundaryNote:"No parent current arrays are added here; the complete12-proper combination is a separate unexecuted gate."},
  {id:"finite_ed_fourpoint_supplies_independent_radiative_Ward_comparison",from:finitePartonicTriangles.id,to:radiativeElectronDownExchange.id,relation:"requires",
    label:"The same-action e-d fourpoint class is freshly integrated at generic shifted momenta after the actual E/D/S currents.",
    claimBoundaryNote:"A fourpoint pole or Ward RHS is not a transverse current or physical coefficient."},
  {id:"longitudinal_ed_fourpoint_constrains_covariant_radiative_class",from:finiteLongitudinalTriangles.id,to:radiativeElectronDownExchange.id,relation:"requires",
    label:"Exact d longitudinal e-d conventions constrain independently derived positive-loop-sign rank6 current words and finite matrices.",
    claimBoundaryNote:"Generic numerical integration utilities may be reused; e-u current tensors and incoming order/signs are not relabelled."},
  {id:"common_EV_dictionary_constrains_ed_current_counterterms",from:quarkOPEFiniteMap.id,to:radiativeElectronDownExchange.id,relation:"requires",
    label:"Common EA/EB/source coordinates constrain independently calculated e-d poles and their finite compensation, without a second loop.",
    claimBoundaryNote:"Off-shell partonic counterterms do not supply a neutron observable or complete EW/LSZ/hadronic/input matching."},
  {id:"authenticated_endpoint_map_documents_independent_ed_phase_discipline",from:radiativeContactOrderMap.id,to:radiativeElectronDownExchange.id,relation:"documents",
    label:"The authenticated endpoint/phase discipline motivates an independent incoming-d action derivation and transverse wrong-order tests.",
    claimBoundaryNote:"The compatible six parent seeds are not reassembled here; no duplicate parent current, field or addback is counted."},
  {id:"sealed_contact_operator_moments_supply_explicit_endpoint_state_map",from:radiativeContactCurrent.id,to:radiativeContactOrderMap.id,relation:"requires",
    label:"Retained ordered operators and scalar moments admit endpoint exchange and the independently integrated finite transverse correction.",
    claimBoundaryNote:"Unchanged-label parent tensors are not silently reused or relabelled; their bytes and historical state claims remain frozen."},
  {id:"action_routed_eu_current_supplies_common_six_seed_subset",from:radiativeElectronUpExchange.id,to:radiativeContactOrderMap.id,relation:"requires",
    label:"Only after the corrected full contact map passes are the three sealed e-u seeds added once with their independently integrated shifted fourpoint functions.",
    claimBoundaryNote:"Six proper seeds are not full connected radiation or quantum BRST; remaining proper/external/field/input/closed-loop classes stay open."},
  {id:"common_EV_source_dictionary_constrains_UV_finite_contact_order_correction",from:quarkOPEFiniteMap.id,to:radiativeContactOrderMap.id,relation:"requires",
    label:"Exact d poles and finite Laurent/EA/EB source terms commute with the UV-finite transverse correction in the same scheme.",
    claimBoundaryNote:"No new physical counterterm value, extra RI factor or second EV loop is generated by endpoint reparameterization."},
  {id:"finite_eu_fourpoint_supplies_independent_radiative_Ward_RHS",from:finitePartonicTriangles.id,to:radiativeElectronUpExchange.id,relation:"requires",
    label:"Same-action, same-state e-u fourpoint functions are independently integrated at generic shifted momenta after the actual three current tensors.",
    claimBoundaryNote:"A fourpoint pole or Ward RHS never fills transverse current tensors or supplies a physical coefficient."},
  {id:"longitudinal_eu_fourpoint_constrains_massless_covariant_radiative_class",from:finiteLongitudinalTriangles.id,to:radiativeElectronUpExchange.id,relation:"requires",
    label:"The frozen covariant-photon and exact d fourpoint scheme is extended by actual rank6 current moments and finite original-loop integration.",
    claimBoundaryNote:"The new proper e-u background class is not complete connected radiation or full quantum BRST."},
  {id:"derivative_EV_source_dictionary_constrains_radiative_eu_counterterms",from:quarkOPEFiniteMap.id,to:radiativeElectronUpExchange.id,relation:"requires",
    label:"Common EA/EB lifts, P4 and the held source coordinate constrain independently derived current poles and their paired physical compensation.",
    claimBoundaryNote:"A generated EV gets no second loop and an already one-loop current gets no additional RI field factor."},
  {id:"parent_ordered_contact_current_documents_eu_transverse_assembly_gap",from:radiativeContactCurrent.id,to:radiativeElectronUpExchange.id,relation:"documents",
    label:"Sealed contact kernels supply separate provenance and an attachment inventory, while new E/U/S current ordering is derived from the action.",
    claimBoundaryNote:"An explicit endpoint/crossing/state and transverse compatibility map is open; no parent transverse tensor or common six-seed finite sum is admitted."},
  {id:"finite_contact_bubbles_require_actual_radiative_current_comparison",from:finitePartonicContact.id,to:radiativeContactCurrent.id,relation:"requires",
    label:"The same contact action, mass and raw/EOM conventions anchor an independently computed proper background current and shifted-bubble Ward RHS.",
    claimBoundaryNote:"The four-point Ward RHS does not fill an uncomputed five-point tensor or determine its transverse terms; RI fields are not inserted twice."},
  {id:"general_xi_fourpoint_inventory_constrains_radiative_contact_domain",from:finiteLongitudinalTriangles.id,to:radiativeContactCurrent.id,relation:"requires",
    label:"The authenticated massless covariant propagator, spacelike states and source convention constrain the new Feynman/longitudinal current components.",
    claimBoundaryNote:"Only the declared virtual-source-contact proper-current class is closed under this background Ward comparison; full radiative source/leg/BRST domains remain open."},
  {id:"frozen_derivative_EV_map_constrains_radiative_current_counterterms",from:quarkOPEFiniteMap.id,to:radiativeContactCurrent.id,relation:"requires",
    label:"The same raw27 dual and zero-epsilon EV definitions constrain exact d current poles, finite Laurent terms and opposite source/current scheme compensation.",
    claimBoundaryNote:"A zero projected UV moment does not discard raw/EV Laurent information or provide a physical source boundary."},
  {id:"contact_longitudinal_class_requires_actual_triangle_complement",from:finiteLongitudinalContacts.id,to:finiteLongitudinalTriangles.id,relation:"requires",
    label:"The same propagator, states, source, field and EV definitions admit a nonoverlapping actual finite triangle slope.",
    claimBoundaryNote:"The contact/field slope and its addback occur once; no missing finite tensor is supplied by cancellation."},
  {id:"sealed_xi1_triangles_anchor_general_xi_inventory",from:finitePartonicTriangles.id,to:finiteLongitudinalTriangles.id,relation:"requires",
    label:"The retained xi1 finite inventory is recovered exactly when the new longitudinal slope has zero multiplier.",
    claimBoundaryNote:"The joined off-shell inventory is not a physical Wilson boundary or the unexecuted one-loop radiative source five-point/BRST completion."},
  {id:"frozen_EV_scheme_constrains_longitudinal_triangle_Laurent_map",from:quarkOPEFiniteMap.id,to:finiteLongitudinalTriangles.id,relation:"requires",
    label:"Exact ordered raw27/EV and inverse source coordinates constrain the new rank-four Laurent terms before final P4.",
    claimBoundaryNote:"Finite generated-EV compensation does not authorize a second loop or a direct hadronic/neutral numerical transfer."},
  {id:"xi1_contact_component_anchors_longitudinal_contact_extension",from:finitePartonicContact.id,to:finiteLongitudinalContacts.id,relation:"requires",
    label:"Same massive contact/RI-field conventions and source signs anchor an independently calculated finite longitudinal response.",
    claimBoundaryNote:"The off-shell xi dependence is computed, not forced to cancel; the longitudinal exchange/proper complement is unexecuted."},
  {id:"sealed_xi1_inventory_constrains_partial_general_gauge_join",from:finitePartonicTriangles.id,to:finiteLongitudinalContacts.id,relation:"requires",
    label:"The complete xi1 diagram inventory is recovered exactly when the new longitudinal contact/field increment has zero multiplier.",
    claimBoundaryNote:"At xi other than1 the calculated contact increment does not supply the missing longitudinal exchange/proper or five-point class."},
  {id:"frozen_EV_map_constrains_longitudinal_contact_Laurent_scheme",from:quarkOPEFiniteMap.id,to:finiteLongitudinalContacts.id,relation:"requires",
    label:"The same final raw27/P4/EV and inverse source coordinates constrain new finite Laurent and endpoint-EOM comparisons.",
    claimBoundaryNote:"Component Ward and EV identities do not establish full finite BRST closure or physical EW/hadron matching."},
  {id:"contact_component_requires_finite_triangle_complement",from:finitePartonicContact.id,to:finitePartonicTriangles.id,relation:"requires",
    label:"The same action, scheme, kinematics and external-field prescription admit the independently calculated nonoverlapping exchanges and proper vertex.",
    claimBoundaryNote:"Only the declared off-shell partonic diagram inventory is joined; physical EW/LSZ/hadronic/input matching remains open."},
  {id:"OPE_complement_slice_requires_new_massive_triangles",from:quarkOPESubtraction.id,to:finitePartonicTriangles.id,relation:"requires",
    label:"The archived UV slice is a subtraction control; actual massive triangles supply its missing finite light remainder.",
    claimBoundaryNote:"Separator closure alone cannot fill a finite amplitude or erase its extra off-shell tensor structures."},
  {id:"Q5_EV_map_constrains_finite_triangle_scheme",from:quarkOPEFiniteMap.id,to:finitePartonicTriangles.id,relation:"requires",
    label:"The unchanged ordered raw27/Q5/source and epsilon-lift definitions constrain the new rank-two Laurent terms.",
    claimBoundaryNote:"The old independent tree-EV insertion interface is not another loop on a generated EV or a physical boundary."},
  {id:"old_OPE_contact_slice_requires_new_massive_finite_remainder",from:quarkOPESubtraction.id,to:finitePartonicContact.id,relation:"requires",
    label:"The same source, d-dimensional raw basis and chiOmega prescription define the subtraction slice; the massive light remainder is evaluated independently.",
    claimBoundaryNote:"An old UV addback is not the new finite amplitude, and adding the full plus contact addback twice is forbidden."},
  {id:"old_Q5_EV_convention_constrains_contact_finite_scheme",from:quarkOPEFiniteMap.id,to:finitePartonicContact.id,relation:"requires",
    label:"The finite contact form factor uses the inherited Q5/source and zero-epsilon EV definitions, explicit EOM remainder and inverse coefficient/operator maps.",
    claimBoundaryNote:"A partonic matrix element is not a physical Wilson boundary or a quark-to-hadron matching result."},
  {id:"charged_action_contacts_supply_finite_contact_subset",from:chargedUV.id,to:finitePartonicContact.id,relation:"requires",
    label:"The completeD charged source fixes all three local photon attachments; no Ward-fitted contact coefficient is introduced.",
    claimBoundaryNote:"Local source Ward tests do not establish full finite loop/five-point gauge closure for the omitted exchange and proper-current classes."},
  {id:"central_same_model_projection_requires_fresh_external_energy_states",from:centralCommonInclusiveBorn.id,to:threeEnergyInclusiveBorn.id,relation:"requires",
    label:"The immutable central control fixes conventions; new external energies require fresh states, energy-keyed reference coefficients and actual angular integrals.",
    claimBoundaryNote:"Reusing stateless algebra does not authorize central-value or held-angle interpolation, a continuous spectrum or physical matching."},
  {id:"exact_recoil_real_requires_energy_regulator_source_matched_virtuals",from:exactRecoilRealExternal.id,to:threeEnergyInclusiveBorn.id,relation:"requires",
    label:"Each discrete energy and actual regulator mass joins only after phase space, electron-track acceptance, source order and units match.",
    claimBoundaryNote:"Missing real mass points must execute; universal logs, graph reflection and unassigned physical remainders supply no finite rate authority."},
  {id:"same_Born_functional_requires_central_fresh_SM_angular_states",from:fullSoftBornVirtualJoin.id,to:centralCommonInclusiveBorn.id,relation:"requires",
    label:"The same functional/conventions and immutable ancestry constrain a new three-source angular operator, with actual common-regulator evaluations.",
    claimBoundaryNote:"The old held matrices are controls; no single-angle-to-inclusive interpolation or physical matching authority is admitted."},
  {id:"exact_recoil_real_spectrum_requires_matching_central_virtual_projection",from:exactRecoilRealExternal.id,to:centralCommonInclusiveBorn.id,relation:"requires",
    label:"The same electron-track acceptance, source orders, units and recoil phase space permit an explicit common-state real/virtual projection.",
    claimBoundaryNote:"The numerical operator must execute its source/order/normalization checks; a graph relation does not establish regulator cancellation or physical completeness."},
  {id:"same_Born_contact_model_supplies_exact_recoil_radiation",from:elasticBornConvention.id,to:exactRecoilRealExternal.id,relation:"requires",
    label:"The same elastic weak/EM functions and16-node straight contact define the bounded radiative Born amplitude at four-body states.",
    claimBoundaryNote:"No transverse nonpole physical tensor or inclusive virtual function is inferred from the elastic Ward identity."},
  {id:"single_angle_virtual_join_documents_missing_inclusive_continuum",from:fullSoftBornVirtualJoin.id,to:exactRecoilRealExternal.id,relation:"documents",
    label:"Executed D/Pauli virtual functions can be assembled at their exact frozen states while their angular/SM/regulator continuum remains a typed missing calculation.",
    claimBoundaryNote:"A virtual amplitude at cn=.25 is not an electron-track inclusive spectrum; this edge grants no numeric observable bridge."},
  {id:"joint_reference_annuli_supply_full_soft_virtual_join",from:jointReferenceContour.id,to:fullSoftBornVirtualJoin.id,relation:"requires",
    label:"The same residue, source conventions and sealed hard matrices are joined to the executed full soft Born functional.",claimBoundaryNote:"Finite-state artificial-boundary cancellation closes only the declared virtual Born component, not real/external or physical matching."},
  {id:"same_Born_convention_supplies_full_soft_numerators",from:elasticBornConvention.id,to:fullSoftBornVirtualJoin.id,relation:"requires",
    label:"Authenticated form factors, both nucleon orderings and all source/weak contacts define the full soft numerator.",claimBoundaryNote:"A conventional elastic model is not inelastic/current/LSZ/OPE/LEFT physical completion."},
  {id:"chargepole_log_documents_full_soft_IR_subtraction",from:finiteEpSubtraction.id,to:fullSoftBornVirtualJoin.id,relation:"documents",
    label:"The separately calculated connected log supplies an IR subtraction comparator without replacing the full numerator/contact integral.",claimBoundaryNote:"No charge-pole finite projection is promoted to full Born or inclusive authority."},
  {id:"isolated_contour_obstruction_requires_paired_reference_kernel",from:finiteEpSubtraction.id,to:jointReferenceContour.id,relation:"diagnostic_checks",
    label:"The calculated static-reference Sigma supplies the opposite Wick coefficient and the directly integrated paired energy kernel.",claimBoundaryNote:"Removing a decomposition artifact supplies a conditional component; the full soft Born/inclusive and physical matching gates remain open."},
  {id:"same_Born_convention_supplies_joint_reference_and_annuli",from:elasticBornConvention.id,to:jointReferenceContour.id,relation:"requires",
    label:"The same authenticated current, contacts, source factors and h0 define the actual paired reference and full-numerator annuli.",claimBoundaryNote:"The point and outer components are counted once; no partial projection is promoted to a physical neutron coefficient."},
  {id:"finite_elastic_contour_requires_joint_reference_limit",from:elasticFiniteSoftContour.id,to:finiteEpSubtraction.id,relation:"diagnostic_checks",
    label:"The frozen finite-state residues and source conventions supply the static-reference endpoint, finite charge-pole and inclusive IR subtraction calculations.",claimBoundaryNote:"A finite subtraction component and an isolated-contour obstruction leave the full Born/inclusive and physical matching gates open."},
  {id:"same_Born_convention_supplies_finite_ep_subtraction",from:elasticBornConvention.id,to:finiteEpSubtraction.id,relation:"requires",
    label:"The same zero-transfer current and Feynman contact convention are used once in the point subtraction.",claimBoundaryNote:"No complete Born finite coefficient or empirical physical authority follows from this component."},
  {id:"corrected_elastic_window_supplies_low_local_complement",from:elasticPoleWindow.id,to:elasticLowLocalJoin.id,relation:"requires",
    label:"The same source/contact/point convention and corrected fixed tensor recoil define the complementary local jet.",claimBoundaryNote:"Only the declared local order is joined; full physical matching remains open."},
  {id:"local_symmetry_coordinates_supplied_to_elastic_low_join",from:localHardJetBasis.id,to:elasticLowLocalJoin.id,relation:"requires",
    label:"The analytic local gradient is decomposed in the existing S/T plus first8 coordinates.",claimBoundaryNote:"No new basis rank or arbitrary nuisance family supplies a physical coefficient."},
  {id:"elastic_window_requires_finite_soft_contour_review",from:elasticPoleWindow.id,to:elasticFiniteSoftContour.id,relation:"documents",
    label:"Moving electron/proton poles prevent a finite-state hard-band Wick/Taylor continuation through the infrared region.",claimBoundaryNote:"The retained connected soft log is not the full finite inclusive response."},
  {id:"elastic_contour_boundary_qualifies_low_local_join",from:elasticFiniteSoftContour.id,to:elasticLowLocalJoin.id,relation:"documents",
    label:"Distribution/region soft cancellation licenses the first local degree while retaining higher-degree finite-state requirements.",claimBoundaryNote:"Compact contour support and separator additivity do not close physical nonlocal matching."},
  {id:"elastic_offshell_compensation_preserved_in_low_region",from:elasticBornConvention.id,to:elasticFiniteSoftContour.id,relation:"documents",
    label:"The pole EOM-vertex response remains balanced by a negative non-pole tensor shift.",claimBoundaryNote:"cp/cn stay unassigned; no observable elastic-split authority follows."},
  {id:"transition_tensor_functional_supplies_elastic_window_kernels",from:transitionTensorMatching.id,to:elasticPoleWindow.id,relation:"requires",
    label:"The sealed completeD/Pauli functional supplies source contacts and same-residue point subtraction.",claimBoundaryNote:"A finite chosen Born band is only one input to full hadronic matching."},
  {id:"local_hard_jet_supplies_elastic_window_projection",from:localHardJetBasis.id,to:elasticPoleWindow.id,relation:"requires",
    label:"The fixed S/T recoil and canonical first8 coordinates decompose the connected Born Taylor jet.",claimBoundaryNote:"Basis completeness supplies no unknown matching coefficient or missing physical term."},
  {id:"quark_OPE_boundary_documents_elastic_window_complement",from:quarkOPESubtraction.id,to:elasticPoleWindow.id,relation:"documents",
    label:"The quark subtraction is a separate UV interface requiring actual operator matrix elements and the outside-window complement.",claimBoundaryNote:"No bare Q5-to-nucleon numerical coefficient is inserted."},
  {id:"elastic_window_requires_Born_convention_response",from:elasticPoleWindow.id,to:elasticBornConvention.id,relation:"diagnostic_checks",
    label:"Transverse EOM vertices preserve on-shell residues while shifting the chosen elastic pole component.",claimBoundaryNote:"Unknown cp/cn and the compensating non-pole remainder prevent observable elastic-split authority."},
  {id:"hadronic_completeness_gate_requires_bounded_local_symmetry_basis",from:hadronicSourceCompleteness.id,to:localHardJetBasis.id,relation:"requires",
    label:"The open operator-admission question is resolved by a bounded covariant local-jet theorem.",claimBoundaryNote:"The theorem requires the stated chirality/analyticity assumptions and does not supply physical matching coefficients."},
  {id:"quark_finite_source_conventions_document_local_jet_dictionary",from:quarkOPEFiniteMap.id,to:localHardJetBasis.id,relation:"documents",
    label:"The frozen raw27/Q5 and source/EOM conventions anchor the symbolic tree matrix and coordinate pairing.",claimBoundaryNote:"Perturbative source conventions do not determine unknown hadronic two-/three-current finite constants."},
  {id:"bounded_local_jet_required_for_existing_quotient_coverage",from:localHardJetBasis.id,to:localJetQuotientCoverage.id,relation:"requires",
    label:"The complete admitted local jet supplies the columns tested against existing static and R4 projections.",claimBoundaryNote:"Local spectral containment does not bound nonlocal physical remainders or show experimental identifiability."},
  {id:"sealed_recoil_family_required_for_local_coverage_audit",from:recoilRemainderOrderAudit.id,to:localJetQuotientCoverage.id,relation:"requires",
    label:"The frozen scalar R4 family covers all admitted local recoil terms, while the narrower joint family remains qualified.",claimBoundaryNote:"No new rational family, joint rank or physical coefficient is inferred from this coverage test."},
  {id:"transition_tensor_source_kernel_requires_quark_OPE_subtraction",from:transitionTensorMatching.id,to:quarkOPESubtraction.id,relation:"requires",
    label:"The same source kernels admit an independently contracted perturbative UV subtraction operator.",claimBoundaryNote:"A perturbative quark subtraction is not authenticated hadronic matrix elements or a finite physical inner coefficient."},
  {id:"affine_Q5_source_flow_checks_independent_quark_OPE_poles",from:q5AffineFlow.id,to:quarkOPESubtraction.id,relation:"diagnostic_checks",
    label:"The independently calculated full Q5 poles and Pauli/Fermi product agree with the frozen affine source generator.",claimBoundaryNote:"Comparison follows new contraction and does not supply numerical source strengths or unknown physical boundary terms."},
  {id:"genuine_derivative_EV_scheme_required_for_quark_finite_map",from:genuineDerivativeEV.id,to:quarkOPEFiniteMap.id,relation:"requires",
    label:"The fixed zero-epsilon derivative definitions are independently reinserted before the finite Q5 projection.",claimBoundaryNote:"Finite insertion agreement is not full off-shell BRST or physical hadronic matching closure."},
  {id:"mass_EV_scheme_required_for_quark_finite_map",from:finiteMassEV.id,to:quarkOPEFiniteMap.id,relation:"requires",
    label:"The fixed mass-EV sources and MS spurions determine an independently checked finite map and inverse-transpose pairing.",claimBoundaryNote:"Synthetic massive EOM checks do not authenticate physical input conversion or arbitrary tree-EV boundaries."},
  {id:"point_static_virtual_scheme_required_for_transition_tensor_replay",from:pointStaticVirtualScheme.id,to:transitionTensorMatching.id,relation:"requires",
    label:"The frozen point source scheme is the independently replayed elastic subtraction control.",claimBoundaryNote:"Point replay does not supply physical QCD moments or finite matching."},
  {id:"same_real_soft_join_required_for_transition_tensor_subtraction",from:sameModelVirtualRealJoin.id,to:transitionTensorMatching.id,relation:"requires",
    label:"The same point soft component fixes the outer overlap removed by inner matching.",claimBoundaryNote:"IR cancellation alone does not execute physical UV subtraction or match finite LEFT data."},
  {id:"transition_tensor_functional_exposes_hadronic_completeness_gate",from:transitionTensorMatching.id,to:hadronicSourceCompleteness.id,relation:"requires",
    label:"Action-derived source kernels identify lower-degree and first-jet admission requirements.",claimBoundaryNote:"Algebraic tensor controls are not authenticated QCD source coefficients or a complete physical basis."},
  {id:"recoil_order_audit_required_for_lower_degree_completion_coverage",from:recoilRemainderOrderAudit.id,to:hadronicSourceCompleteness.id,relation:"requires",
    label:"The existing R4 family contains the exhibited covariant S/T completion through first light degree.",claimBoundaryNote:"Spectral containment is not amplitude power-counting completeness or a bound on physical remainders."},
  {id:"one_body_covariant_current_required_for_recoil_order_audit",from:sameSchemeOneNucleon.id,to:recoilRemainderOrderAudit.id,relation:"requires",
    label:"The exact six-current and completeD conventions define a fixed-delta1/M expansion including the phase and transfer response.",claimBoundaryNote:"Synthetic current checks do not assign physical FF/input matching."},
  {id:"finite_local_same_spectrum_quotient_required_for_recoil_audit",from:finiteLocalSpectralQuotient.id,to:recoilRemainderOrderAudit.id,relation:"requires",
    label:"The same spectrum, frozen bulk domain and all point local columns anchor the enlarged family.",claimBoundaryNote:"No physical remainder is assigned zero by using static Born coordinates."},
  {id:"recoil_order_family_required_for_tree_input_quotient",from:recoilRemainderOrderAudit.id,to:treeInputNonlocalQuotient.id,relation:"requires",
    label:"A derived rational family and explicit order ledger distinguish tree calibration products from next-order photon corrections.",claimBoundaryNote:"Conditional mathematical rank is not sensitivity or a physical error bound."},
  {id:"known_SM_virtual_real_function_required_for_tree_input_tangent",from:sameModelVirtualRealJoin.id,to:treeInputNonlocalQuotient.id,relation:"requires",
    label:"The actual SM radiative function is a same-order response to an unassigned tree D normalization bias.",claimBoundaryNote:"No physical calibration coefficient or extra loop on EW-generated contacts is inferred."},
  {id:"same_model_IR_component_required_for_finite_local_quotient",from:sameModelVirtualRealJoin.id,to:finiteLocalSpectralQuotient.id,relation:"requires",
    label:"The same spectrum's known component and18 symbolic local columns define a continuum quotient on a preregistered interior energy interval.",
    claimBoundaryNote:"Only finite local matching and retained Born normalization are annulled; arbitrary physical nonlocal remainders remain unconstrained."},
  {id:"point_static_source_basis_required_for_functional_rank",from:pointStaticVirtualScheme.id,to:finiteLocalSpectralQuotient.id,relation:"requires",
    label:"All eight amplitude structures per source enter exact unpolarized trace identities before functional rank reduction.",
    claimBoundaryNote:"Spectral redundancy does not remove unknown finite coefficients, supply an empirical fit or promote a physical prediction."},
  {id:"point_real_action_required_for_virtual_local_scheme",from:outerRealAmplitudes.id,to:pointStaticVirtualScheme.id,relation:"requires",
    label:"The signed point action and independent source coordinates fix loop/contact/field counting.",claimBoundaryNote:"The point EFT mixing is not a canonical quark-source conversion or physical input match."},
  {id:"point_virtual_local_scheme_required_for_IR_join",from:pointStaticVirtualScheme.id,to:sameModelVirtualRealJoin.id,relation:"requires",
    label:"The UV-subtracted amplitude and symbolic finite local basis supply both D interference terms and the Pauli virtual source.",claimBoundaryNote:"Unknown finite inner constants stay unknown."},
  {id:"preserved_real_residual_required_for_same_model_IR_join",from:outerRealResponse.id,to:sameModelVirtualRealJoin.id,relation:"requires",
    label:"The unchanged real polynomial is joined through a newly derived massive-soft regulator constant.",claimBoundaryNote:"IR/separator closure does not determine physical recoil, structure or input-extraction corrections."},
  {id:"one_body_completeD_convention_required_for_outer_real",from:sameSchemeOneNucleon.id,to:outerRealAmplitudes.id,relation:"requires",
    label:"The same positive Born phase and complete-D coordinate define the bounded point action.",claimBoundaryNote:"This does not fill missing physical current/structure inputs."},
  {id:"photon_source_coordinate_documents_outer_real",from:boundedEWSourceMatrix.id,to:outerRealAmplitudes.id,relation:"documents",
    label:"The real photon dipole coefficient has explicit GeV-to-MeV units and no factored electric charge.",claimBoundaryNote:"No source matrix, quark bilocal kernel or archived inference is imported numerically."},
  {id:"action_real_amplitudes_required_for_soft_subtracted_response",from:outerRealAmplitudes.id,to:outerRealResponse.id,relation:"requires",
    label:"Real amplitudes and independently checked static phase space generate the energy polynomial and soft coefficient.",claimBoundaryNote:"Inner/virtual/current/input matching remains missing; no full alpha-times-source prediction."},
  {id:"one_body_current_convention_required_for_Ward_interface",from:sameSchemeOneNucleon.id,to:wardConstrainedInput.id,relation:"requires",
    label:"The exact q/gamma5/current and normalization conventions define the Ward reduction.",claimBoundaryNote:"The physical mass split is not substituted for a QCD scalar input."},
  {id:"QCD_dictionary_required_for_Ward_scheme_contract",from:pureQCDCurrentDictionary.id,to:wardConstrainedInput.id,relation:"requires",
    label:"Mass-density scale invariance and nonsinglet current definitions fix the common scheme.",claimBoundaryNote:"EM/isospin and finite source/input translations remain separate."},
  {id:"Ward_interface_required_for_primary_finite_q2_partial",from:wardConstrainedInput.id,to:finiteQ2PartialInput.id,relation:"requires",
    label:"The pseudoscalar density is a constrained output, not an extra independent input likelihood.",claimBoundaryNote:"Unknown cross-covariance, QCD mass sums and embedding remainders prevent a complete scenario."},
  {id:"same_scheme_response_requires_QCD_dictionary_derivation",from:sameSchemeOneNucleon.id,to:pureQCDCurrentDictionary.id,relation:"requires",
    label:"The declared full-current/source convention supplies the amplitude pairing to be preserved.",claimBoundaryNote:"Deriving the dictionary does not populate absent form factors or input matching."},
  {id:"frozen_Q5_QCD_quotient_required_for_current_dictionary",from:q5AffineFlow.id,to:pureQCDCurrentDictionary.id,relation:"requires",
    label:"The exact frozen Rs and Q5-independentD lift fix the descendant mixing and order ledger.",claimBoundaryNote:"The optional QCD-LL map does not rewrite the NEW fixed-one-loop source calculation."},
  {id:"QCD_dictionary_required_for_partial_lattice_charge_conversion",from:pureQCDCurrentDictionary.id,to:independentChargeInventory.id,relation:"requires",
    label:"Executed mass/current/coefficient conversion carries primary charges between declared scale/flavor schemes.",claimBoundaryNote:"A partial q2=0 inventory remains unable to produce a physical neutron rate or full covariance."},
  {id:"old_one_body_conventions_required_for_five_source_interface",from:lowEnergy.id,to:sameSchemeOneNucleon.id,relation:"requires",
    label:"Explicit normalization/unit conversion reuses spinors and the full tensor form-factor convention.",claimBoundaryNote:"Old inferred kappas and 2GeV charges are not numerical inputs."},
  {id:"NEW_source_chain_required_for_conditional_one_body_composition",from:newTeVLowSourceChain.id,to:conditionalNEWOneBody.id,relation:"requires",
    label:"The independent-D five-source matrix composes through C7/CSM after unit conversion.",claimBoundaryNote:"The10GeV source remains diagnostic, with physical thresholds and source conversion unknown."},
  {id:"same_scheme_one_nucleon_response_required_for_NEW_composition",from:sameSchemeOneNucleon.id,to:conditionalNEWOneBody.id,relation:"requires",
    label:"The versioned functional supplies dGamma, Gamma and denominator-correct A/shape responses.",claimBoundaryNote:"Missing caller FF functions, scheme conversion and covariance block a physical neutron prediction."},
  {id:"joint_GF_Vud_contract_required_for_NEW_one_body_response",from:jointMuonVudInputs.id,to:conditionalNEWOneBody.id,relation:"requires",
    label:"Actual calibration response rows remain unknown in the joint input Jacobian.",claimBoundaryNote:"Common normalization cancellation does not assign unknown calibration rows or solve input matching."},
  {id:"canonical_Q5_conditions_required_for_NEW_TeV_projection",from:lightQuarkScalarCompletion.id,to:newTeVSourceBoundary.id,relation:"requires",
    label:"Canonical field/mass/input conditions and the first-light Q5 target classify the complete generated source response.",claimBoundaryNote:"The NEW boundary is not a conversion of any archived source inference."},
  {id:"NEW_TeV_generated_boundary_required_for_LOW_chain",from:newTeVSourceBoundary.id,to:newTeVLowSourceChain.id,relation:"requires",
    label:"The independently derived generated operator projection supplies the high-to-matching log once.",claimBoundaryNote:"No generated coefficient is reset to zero at the matching scale or promoted to an observed source."},
  {id:"conditional_affine_Q5_flow_required_for_NEW_TeV_chain",from:q5AffineFlow.id,to:newTeVLowSourceChain.id,relation:"requires",
    label:"The full local/product source flow acts on the controlled tree boundary at fixed one-loop order.",claimBoundaryNote:"Physical threshold, input and hadronic prescriptions remain unknown."},
  {id:"finite_mass_dictionary_required_for_NEW_TeV_chain",from:q5MassDictionary.id,to:newTeVLowSourceChain.id,relation:"requires",
    label:"The same-amplitude mass/EOM bridge fixes the pole-to-MS source coordinates without hidden higher-loop products.",claimBoundaryNote:"Generic independent mass/EV boundaries are not authenticated by this controlled source choice."},
  {id:"canonical_Q5_source_requires_mass_dictionary",from:lightQuarkScalarCompletion.id,to:q5MassDictionary.id,relation:"requires",
    label:"The fixed-pole electron source and symbolic MS quark target determine the required same-amplitude LEFT mass dictionary.",claimBoundaryNote:"No mass number swap or physical input refit follows."},
  {id:"Q5_mass_dictionary_required_for_affine_flow",from:q5MassDictionary.id,to:q5AffineFlow.id,relation:"requires",
    label:"Finite mass/EOM and source-order maps define the conditional transport coordinates.",claimBoundaryNote:"Leading-SM NP input responses remain separate unknown process contractions."},
  {id:"canonical_Q5_boundary_required_for_affine_flow",from:lightQuarkScalarCompletion.id,to:q5AffineFlow.id,relation:"requires",
    label:"The full canonical source matrix supplies tree and additive one-loop boundaries in their admitted coordinates.",claimBoundaryNote:"Other generated SMEFT and physical-input finite boundaries remain unknown."},
  {id:"old_QCD_QED_quotient_required_for_affine_Q5_flow",from:chargedQCD.id,to:q5AffineFlow.id,relation:"requires",
    label:"The exact mass-source-normalized homogeneous quotient is reused without appending mass running twice.",claimBoundaryNote:"This does not admit noncommuting resummation or physical low-scale thresholds."},
  {id:"bilocal_source_requires_full_affine_Q5_product",from:electronMassBilocalSource.id,to:q5AffineFlow.id,relation:"requires",
    label:"The old electron field source is extended with independently contracted quark-mass product chains in all five directions.",claimBoundaryNote:"A source kernel is not an authenticated boundary or observable bridge."},
  {id:"light_Q5_target_requires_phi_scalar_completion",from:lightQuarkSpurionTarget.id,to:lightQuarkScalarCompletion.id,relation:"requires",
    label:"Frozen Q5/raw27 and independent full-RGE source maps define the scalar completion.",claimBoundaryNote:"Canonical source closure does not close physical input or hadronic matching."},
  {id:"partial_scalar_ledger_requires_actual_phi_condition",from:lightQuarkUpTensor.id,to:lightQuarkScalarCompletion.id,relation:"requires",
    label:"Previously computed scalar diagrams combine with the independently calculated vertex and pole-source condition.",claimBoundaryNote:"The historical failed scalar snapshot remains unchanged."},
  {id:"canonical_mass_source_required_for_phi_scalar_condition",from:canonicalFirstMeMixing.id,to:lightQuarkScalarCompletion.id,relation:"requires",
    label:"Independent eH, field/current and mass maps fix the counterterm once.",claimBoundaryNote:"Charged-Goldstone mass alignment is not a global zero eH or Higgs source."},
  {id:"canonical_first_me_target_extends_to_light_quark_spurions",from:canonicalFirstMeHard.id,to:lightQuarkSpurionTarget.id,
    relation:"requires",label:"The fixed signed D/me matrix and old physical quotient anchor the enlarged symbolic quark-mass target.",
    claimBoundaryNote:"A first-me result cannot set new light lequ/ledq responses or finite quark-mass coefficients zero."},
  {id:"light_quark_target_supplies_independent_up_tensor_component",from:lightQuarkSpurionTarget.id,to:lightQuarkUpTensor.id,
    relation:"requires",label:"Frozen raw27 chirality, source coordinates and independent tensor RGE admit the calculated gauge-closed up-tensor source component.",
    claimBoundaryNote:"Full scalar and finite mass/input/hadronic matching remain unknown; no empirical or observable bridge is admitted."},
  {id:"frozen_full_D_scheme_required_for_up_tensor_nonoverlap",from:genuineDerivativeEV.id,to:lightQuarkUpTensor.id,
    relation:"requires",label:"The old D7 EV and inverse-transpose maps keep the complete-D quark descendant separate from a new independent tensor increment.",
    claimBoundaryNote:"A zero factorizing-class independent tensor row is not a global zero or full first-light matching."},
  {id:"first_me_source_basis_requires_independent_canonical_mixing",from:firstElectronMassSource.id,to:canonicalFirstMeMixing.id,
    relation:"requires",label:"The independent D/M basis fixes the field/source projection of the full Warsaw RGE.",
    claimBoundaryNote:"A local U row is not a global ADM or finite physical input conversion."},
  {id:"canonical_first_me_mixing_requires_finite_source_replay",from:canonicalFirstMeMixing.id,to:canonicalFirstMeHard.id,
    relation:"requires",label:"Independently derived U fixes the local scale/source subtraction for the calculated first-me hard class.",
    claimBoundaryNote:"This bounded source match does not supply actual GF/Vud extraction or archive conversion."},
  {id:"first_me_LEFT_product_requires_full_hard_mass_source",from:electronMassBilocalSource.id,to:canonicalFirstMeHard.id,
    relation:"requires",label:"The frozen derivative, mass and field LEFT source supplies the hard-soft subtraction once.",
    claimBoundaryNote:"The earlier failed box-only finite result is preserved; its +3 field completion is not added a second time."},
  {id:"bounded_W_B_source_matrix_extends_at_first_electron_mass",from:boundedEWSourceMatrix.id,to:canonicalFirstMeHard.id,
    relation:"requires",label:"The original independent W/B D columns remain fixed while new raw diagrams supply the independent mass row.",
    claimBoundaryNote:"No photon one-loop row, physical W/B/2GeV map, observable bridge or empirical validation is supplied."},
  {id:"closed_F_source_supplies_first_mass_unreduced_projection",from:chargedEWFermion.id,to:firstElectronMassSource.id,
    relation:"requires",label:"The frozen closed-SM-fermion/input amplitude multiplies complete D on massive states, fixing its descendant and zero independent M only in this class.",
    claimBoundaryNote:"Other gauge/Yukawa/Goldstone hard mass and input/source conversions are not supplied by factorization."},
  {id:"ordered_mass_EV_scheme_required_for_first_mass_source",from:finiteMassEV.id,to:firstElectronMassSource.id,
    relation:"requires",label:"Canonical mass ranks and the full coefficient/source inverse transpose distinguish derivative descendants from independent meVLL.",
    claimBoundaryNote:"An EOM/state identity is not complete off-shell/BRST closure or physical input matching."},
  {id:"first_mass_basis_required_for_bilocal_subtraction",from:firstElectronMassSource.id,to:electronMassBilocalSource.id,
    relation:"requires",label:"The independent mass row receives5/3 derivative-origin,4 internal-mass and-3 electron-field sources with separate ordered evanescent terms.",
    claimBoundaryNote:"The new LEFT subtraction constrains finite EW matching but does not fill its missing hard lepton completion."},
  {id:"full_derivative_photon_product_requires_mass_field_completion",from:chargedGaugeFinite.id,to:electronMassBilocalSource.id,
    relation:"documents",label:"The frozen full derivative tensor supplies the mass-EOM projection; new mass numerators and lower-dimensional fields complete its first-me source.",
    claimBoundaryNote:"The old D-only gauge packet is not retrospectively promoted to a full finite-mass amplitude."},
  {id:"independent_W_B_photon_sources_required_for_mass_poles",from:boundedEWSourceMatrix.id,to:electronMassBilocalSource.id,
    relation:"requires",label:"The frozen charged-tree and photon-source relation fixes the correlated W cancellation and independent nonzero B mass column.",
    claimBoundaryNote:"A source-correlated zero is not global ADM zero or a full physical W/B boundary."},
  {id:"frozen_neutron_source_supplies_crossed_muon_direct_vertex",from:"electron.weak.neutron_beta_tree_benchmark",to:muonDirectGFInput.id,
    relation:"requires",label:"The same signed complete-D electron pair vertex is contracted with a muon left current and integrated over its distinct three-body state.",
    claimBoundaryNote:"A shared vertex is not shared nuclear phase space, finite Wilson conversion or full physical input response."},
  {id:"direct_muon_kernel_supplies_known_joint_input_row",from:muonDirectGFInput.id,to:jointMuonVudInputs.id,
    relation:"requires",label:"The calculated direct-tree muon response enters the primitive first-order GF/Vud/neutron Jacobian with unknown additive extraction directions retained.",
    claimBoundaryNote:"The shared muon normalization cancels only after both measured inputs in common conventions are held fixed; real RC remains unknown."},
  {id:"superallowed_input_equations_supply_joint_GF_Vud_conditioning",from:superallowedInputResponse.id,to:jointMuonVudInputs.id,
    relation:"requires",label:"The prior shared-current input equation is extended with explicit underlying GF and a separate muon calibration row.",
    claimBoundaryNote:"Ideal Fermi endpoints do not replace actual superallowed extraction, nuclear effects or covariance."},
  {id:"SM_muon_hard_packet_documents_separate_direct_tree_order",from:smMuonHardInput.id,to:jointMuonVudInputs.id,
    relation:"documents",label:"The completed SM hard remainder and the NP direct-tree input response have separate perturbative roles; no extra H_W correction or product is applied.",
    claimBoundaryNote:"Their coexistence does not close alpha*kappa matching or authenticate archive/high-scale conversion."},
  {id:"finite_g_mass_difference_checks_HW_universal_field_overlap",from:finiteGOpenFlavor.id,to:sameOrderAmplitudeInventory.id,
    relation:"diagnostic_checks",label:"The excluded massless charged-W field equals the field row already in H_W; adding it twice fails gauge closure.",
    claimBoundaryNote:"An exact overlap is not an additional amplitude or physical Vud conversion."},
  {id:"charged_fourpoint_completion_requires_nonoverlapping_source_inventory",from:chargedGaugeFinite.id,to:sameOrderAmplitudeInventory.id,
    relation:"documents",label:"The completed H_W gauge packet already retains ordinary quark current, dipole-lepton and D7 four-point classes with their soft/EV rules.",
    claimBoundaryNote:"Only retained rows are mapped; missing massive/off-shell and physical-input directions remain open."},
  {id:"bosonic_W_functions_supply_SM_muon_input_with_new_weights",from:bosonicWTwoPoint.id,to:smMuonHardInput.id,
    relation:"requires",label:"PiPole-Pi0, new VLL boxes, ordinary currents and independent SM g counterterm close the leading-light hard muon input.",
    claimBoundaryNote:"The old dipole source uses different self-energy weights and a canceled proper-muon remainder; this is not another H_W correction."},
  {id:"SM_muon_input_requires_same_order_inventory",from:sameOrderAmplitudeInventory.id,to:smMuonHardInput.id,
    relation:"requires",label:"The inventory distinguishes the new D6 VLL/QED/EV input problem from already completed D7 source classes.",
    claimBoundaryNote:"The SM parameter bridge does not compute NP GF response, actual Vud extraction or finite archive Wilson conversion."},
  {id:"finite_g_source_projection_requires_physical_input_response",from:finiteGOpenFlavor.id,to:superallowedInputResponse.id,
    relation:"requires",label:"The common-current coordinate factor must be conditioned through a genuinely shared calibration input rather than appended to observables.",
    claimBoundaryNote:"The Jacobian leaves the actual nuclear/radiative/extraction response unknown and does not supply physical Vud conversion."},
  {id:"frozen_neutron_action_supplies_ideal_Fermi_calibration_kernel",from:"electron.weak.neutron_beta_tree_benchmark",to:idealFermiCalibration.id,
    relation:"requires",label:"The same complete-D sign, outgoing transfer, finite electron mass and unchanged archived rD rows anchor the ideal Fermi response.",
    claimBoundaryNote:"An external static vector source is not the actual superallowed transition ensemble or a physical nuclear current calculation."},
  {id:"shared_Vud_input_Jacobian_conditions_ideal_Fermi_response",from:superallowedInputResponse.id,to:idealFermiCalibration.id,
    relation:"documents",label:"The calculated ideal response supplies a conditional example of the otherwise unknown real calibration row.",
    claimBoundaryNote:"Endpoint proxy rows never replace the unknown real-extraction row or close universal finite-g matching."},
  {id:"gaugeless_source_map_supplies_fixed_MW_finite_g_mass_projection",from:openFlavorYukawaSource.id,to:finiteGOpenFlavor.id,
    relation:"requires",label:"The same full-flavor source/pole-field convention and unitary source pole are extended by massive W and Rxi Goldstone kernels at fixed MW.",
    claimBoundaryNote:"The gaugeless map is a control and overlap reference, not an additional contribution or physical-Vud input conversion."},
  {id:"closed_input_region_provenance_separates_open_flavor_yukawa_source_map",from:closedInputRegionProvenance.id,to:openFlavorYukawaSource.id,
    relation:"documents",label:"The independent open-current calculation excludes prior closed-input, tadpole and real-pole conversions and declares its flavor-source convention.",
    claimBoundaryNote:"A source/pole-field map in the gaugeless Yukawa limit is not full finite-g dipole matching or a decay rate."},
  {id:"first_mb2_closed_input_documents_b4_region_input_qualification",from:closedInputBottomMass.id,to:closedInputRegionProvenance.id,
    relation:"documents",label:"The higher-order region split qualifies input/source provenance while preserving the admitted first-mb² result.",
    claimBoundaryNote:"This is a region/input diagnostic, not a new massive Wilson or physical rate coefficient."},
  {id:"frozen_closed_fermion_class_requires_mass_overlap_subtraction",from:chargedEWFermion.id,to:closedInputBottomMass.id,
    relation:"requires",label:"The prior top/massless-partner closed-input class is an exact subtraction reference.",
    claimBoundaryNote:"Only the separately projected mass increment is calculated; no old H_F duplication or open-flavor completion."},
  {id:"bounded_gauge_source_matrix_documents_closed_input_mass_increment",from:boundedEWSourceMatrix.id,to:closedInputBottomMass.id,
    relation:"documents",label:"The independent W/B gauge conventions are preserved while a higher-light-order closed-input source is calculated separately.",
    claimBoundaryNote:"A selected mass increment is not a full massive source matrix or an observable correction."},
  {id:"photon_Fermi_product_kernel_required_for_independent_CeB",from:chargedBilocalSoft.id,to:independentCeBCharged.id,
    relation:"requires",label:"The same product-source Lorentz kernel uses independently derived CeB source coefficients and counterterms.",
    claimBoundaryNote:"The CeW product-to-CD ratio is not reused; no neutral empirical coefficient is imported."},
  {id:"CeB_column_supplies_bounded_two_input_matrix",from:independentCeBCharged.id,to:boundedEWSourceMatrix.id,
    relation:"requires",label:"The independently calculated loop column supplies the zero-tree chargedB branch of the bounded matrix.",
    claimBoundaryNote:"Only the declared massless gauge component is supplied; the photon row is tree accuracy and physical transport remains open."},
  {id:"CeW_gauge_column_supplies_bounded_two_input_matrix",from:chargedGaugeFinite.id,to:boundedEWSourceMatrix.id,
    relation:"requires",label:"The unchanged frozen CeW gauge block supplies its own independent first column.",
    claimBoundaryNote:"This is not a universal factor on both Wilson inputs or a full W/B/2GeV vector."},
  {id:"reconciled_UV_inventory_requires_finite_hard_soft_block",from:chargedSourceUVReconciliation.id,to:chargedGaugeFinite.id,
    relation:"requires",label:"The independently corrected action inventory supplies the finite internal-source triangle and complete gauge four-point matching calculation.",
    claimBoundaryNote:"The resulting finite gauge projection leaves physical mass/flavor/full W-B/archive/hadronic gates open."},
  {id:"dipole_Fermi_bilocal_required_for_full_source_soft_replay",from:chargedBilocalSoft.id,to:chargedGaugeFinite.id,
    relation:"requires",label:"The tree photon-dipole/Fermi product is a separately calculated LEFT soft source needed for hard IR cancellation of the full CeW gauge column.",
    claimBoundaryNote:"The bilocal does not overwrite the homogeneous local-D ADM or import a neutral/nuclear coefficient."},
  {id:"failed_openline_inventory_requires_internal_source_triangle",from:chargedOpenAudit.id,to:chargedSourceUVReconciliation.id,
    relation:"diagnostic_checks",label:"An independent unbroken source inventory identifies the omitted internal-vector dipole triangle and checks the corrected local gauge UV sum.",
    claimBoundaryNote:"Old evidence remains immutable; the corrected mass-independent UV projection does not admit finite matching or physical promotion."},
  {id:"bosonic_residue_supplies_openline_UV_audit",from:bosonicChargedProjection.id,to:chargedOpenAudit.id,
    relation:"diagnostic_checks",label:"The frozen nonzero bosonic residue is tested against explicit open-line contractions and a provisional amplitude ledger.",
    claimBoundaryNote:"The combined UV audit fails; no finite hard coefficient or physical promotion is admitted."},
  {id:"EW_input_map_supplies_bosonic_W_function",from:chargedEWInput.id,to:bosonicWTwoPoint.id,
    relation:"requires",label:"The same independent inputs and dependent neutral mass define the explicit linear-Rxi W and FJ one-point diagrams and pole subtraction.",
    claimBoundaryNote:"Renormalized two-point UV/pole tests do not certify a complete charged amplitude or supply a neutral/nuclear input shift."},
  {id:"bosonic_W_function_supplies_charged_source_projection",from:bosonicWTwoPoint.id,to:bosonicChargedProjection.id,
    relation:"requires",label:"Pi(0),Pi(MW²) and same-action parameter/source terms determine the bounded finite-part projection and explicit local UV residue.",
    claimBoundaryNote:"The residue remains nonzero; open-line/box/contact/mixing completion is required before any physical finite EW coefficient."},
  {id:"fermion_class_documents_bosonic_RGE_split",from:chargedEWFermion.id,to:bosonicChargedProjection.id,
    relation:"documents",label:"The frozen closed-fermion RGE component is kept separate when identifying the full diagonal bosonic Warsaw source counterterm.",
    claimBoundaryNote:"Adding the two finite-part classes is bookkeeping, not full gauge/scale-independent matching or a W/B observable."},
  {id:"charged_hard_packet_requires_explicit_EW_input_map",from:chargedEWHard.id,to:chargedEWInput.id,
    relation:"requires",label:"The archived/installed input mismatch is resolved as an explicit parameter and same-bare counterterm map, with unspecified archive finite terms retained.",
    claimBoundaryNote:"The map defines a scheme and benchmark comparison; it does not authenticate an archived one-loop Wilson boundary or match neutral/nuclear observables."},
  {id:"explicit_EW_input_map_supplies_closed_fermion_class",from:chargedEWInput.id,to:chargedEWFermion.id,
    relation:"requires",label:"Same-action input, FJ and bare-mass identities admit the calculated fermionic W/H/source counterterms and finite charged quotient contribution.",
    claimBoundaryNote:"Only the declared closed-fermion class and corresponding UV/scale cancellations are computed; remaining same-scheme EW classes and full W/B/2GeV predictions stay open."},
  { id: "charged_finite_EV_boundary_supplies_EW_hard_soft_subblocks", from: genuineDerivativeEV.id, to: chargedEWHard.id,
    relation: "requires", label: "Same-action source, physical quotient and finite EV maps determine tree admixtures and the one-loop hard/soft subtraction endpoint.",
    claimBoundaryNote: "Only the complete pure-QCD class and selected top W-bubble are computed; the remaining finite EW/input terms stay required and no observable or full W/B column follows." },
  { id: "finite_mass_EV_basis_supplies_genuine_derivative_EV_intake", from: finiteMassEV.id, to: genuineDerivativeEV.id,
    relation: "requires", label: "The fixed finite condition, ordered ranks and exact E/Q/P maps anchor the new genuine derivative sources and the independent right-EOM mass bridge.",
    claimBoundaryNote: "The mass block did not calculate these derivative entries; the new bounded kernel still leaves higher input/BRST and finite EW matching open." },
  { id: "charged_QED_QCD_basis_supplies_finite_mass_EV_task", from: chargedQCD.id, to: finiteMassEV.id,
    relation: "requires", label: "The authenticated physical quotient and mass-source rules anchor the d-dimensional finite mass-current insertion and the explicit comparison lift.",
    claimBoundaryNote: "A finite EV subblock does not determine the missing derivative/BRST or finite EW boundary map, transport a physical seed or supply an observable." },
  { id: "charged_QED_basis_supplies_QCD_fixed_order_connection", from: chargedPhotonBasis.id, to: chargedQCD.id,
    relation: "requires", label: "The same physical representatives and exact E/Q/P maps admit the independently calculated gluon kernel and bounded combined logarithm.",
    claimBoundaryNote: "This physical one-loop connection leaves evanescent/source/finite matching open and does not transport an EW seed unconditionally or change a neutron/nuclear observable." },
  { id: "charged_four_point_UV_requires_distributed_photon_basis", from: chargedUV.id, to: chargedPhotonBasis.id,
    relation: "requires", label: "The frozen open tensor and source conventions are replayed by the new distributed four/five-point operator before the physical EOM quotient.",
    claimBoundaryNote: "The prerequisite on-shell 2x2 matrix is not an ADM or a gauge contact; the new physical logarithm does not close d-dimensional/finite/source matching." },
  { id: "charged_photon_basis_documents_neutron_matching_boundary", from: chargedPhotonBasis.id, to: lowEnergy.id,
    relation: "documents", label: "The partonic photon rows and symbolic quark-mass descendants specify a missing matching boundary for the unchanged neutron response.",
    claimBoundaryNote: "No new neutron observable, finite charged alpha*kappa correction, nuclear two-body LEC or solar transfer is supplied." },
  { id: "neutron_vector_origin_inventory_supplies_charged_UV_intake", from: vectorPrecision.id, to: chargedUV.id,
    relation: "requires", label: "The frozen origin inventory identifies the charged derivative seed and separates it from the installed D6 vector map.",
    claimBoundaryNote: "The UV kernel is computed independently of neutron/nuclear data; this edge neither evolves the seed nor closes D6/D7 finite overlap." },
  { id: "neutron_tree_EOM_controls_document_charged_UV_basis", from: lowEnergy.id, to: chargedUV.id,
    relation: "documents", label: "The earlier on-shell derivative identity motivates independent covariant D/R/M/X and mass-source controls.",
    claimBoundaryNote: "Partonic local UV identities are not complete finite on-shell, observable or geometric-origin authority." },
  { id: "neutron_charge_admission_supplies_vector_precision_update", from: chargeAdmission.id, to: vectorPrecision.id,
    relation: "requires", label: "The new installed-vector map consumes the frozen charge-admitted response operator and its unchanged marginal scenario contract.",
    claimBoundaryNote: "This is an installed D6 model/precision update, not a complete charged finite/radiative calculation or empirical-validation edge." },
  { id: "neutron_vector_precision_checks_origin_inventory", from: lowEnergy.id, to: vectorPrecision.id,
    relation: "diagnostic_checks", label: "The frozen response matrix checks the complete-versus-reduced on-shell derivative basis and rejects a duplicate descendant.",
    claimBoundaryNote: "An on-shell tree identity does not prove full D7 running/finite overlap closure or a renormalized charged S-matrix identity." },
  { id: "neutron_low_energy_matrix_supplies_leading_charge_admission", from: lowEnergy.id, to: chargeAdmission.id,
    relation: "requires", label: "The versioned admission operator consumes the frozen response polynomials and compatible primary charge endpoints.",
    claimBoundaryNote: "A conditional source substitution with marginal sensitivity scenarios; it does not close missing covariance, other currents, radiative matching or physical validation." },
  { id: "neutron_charge_admission_documents_blocked_geometric_origin", from: chargeAdmission.id, to: "research.electron_neutron_beta_geometric_origin_gate",
    relation: "documents", label: "Lattice one-nucleon charges normalize an assumed conversion Hamiltonian rather than derive its geometric origin.",
    claimBoundaryNote: "No creation-vertex, solar two-nucleon, complete-rate or empirical-validation authority follows from leading-charge admission." },
  { id: "frozen_neutron_tree_requires_low_energy_operator_matrix", from: "electron.weak.neutron_beta_tree_benchmark", to: lowEnergy.id,
    relation: "requires", label: "The matrix specializes the same spin-resolved SM/direct current and phase-space normalization.",
    claimBoundaryNote: "This preserves a diagnostic constant-form-factor reference and does not supply complete one-nucleon radiative/recoil matching." },
  { id: "neutron_SM_radiative_family_documents_operator_order_boundary", from: radiative.id, to: lowEnergy.id,
    relation: "documents", label: "The separate inclusive SM family identifies the unresolved axial matching and excluded alpha*kappa terms.",
    claimBoundaryNote: "No SM radiative factor or epsilon_AV value is imported as a new-operator correction." },
  { id: "neutron_mass_phase_space_required_for_inclusive_radiative_SM", from: "electron.weak.neutron_beta_mass_sector_controls",
    to: radiative.id, relation: "requires", label: "The sourced masses and neutron rest-frame endpoint define the inclusive SM energy-bin support.",
    claimBoundaryNote: "The new kernel is a conditional SM outer-radiative calculation with unresolved axial matching; mass identities do not close the physical-baseline gate." },
  { id: "frozen_tree_documents_inclusive_radiative_comparator", from: "electron.weak.neutron_beta_tree_benchmark",
    to: radiative.id, relation: "documents", label: "The frozen constant-form-factor covariant tree kernel is an independent recoil comparator.",
    claimBoundaryNote: "No SM radiative multiplier is applied to the new-dipole columns; charged alpha*kappa matching is uncalculated." },
  edge("neutron_beta_requires_frozen_action", "electron.matching.frozen_warsaw_direct_tree_sign_lock", "electron.weak.neutron_beta_tree_benchmark", "requires", "The neutron W- amplitude uses the same positive Warsaw action and signed high-scale coefficient coordinates."),
  edge("electron_statistics_documents_neutron_beta_sectors", "quantum.field.electron_spinor_statistics", "electron.weak.neutron_beta_mass_sector_controls", "documents", "Canonical anticommutation supplies electron and antineutrino creation operators in the structural sector check."),
  edge("solar_mass_controls_document_neutron_beta_mass_controls", "solar.weak.pp_pep_electron_leg_kinematics", "electron.weak.neutron_beta_mass_sector_controls", "documents", "The same sourced particle masses enter separate neutron, pp and pep Q values with distinct spectra."),
  edge("neutron_beta_mass_controls_required_for_benchmark", "electron.weak.neutron_beta_mass_sector_controls", "electron.weak.neutron_beta_tree_benchmark", "requires", "The operator consumes the neutron rest-frame on-shell phase space and spin-sector definitions."),
  edge("neutron_beta_benchmark_checks_geometric_gate", "electron.weak.neutron_beta_tree_benchmark", "research.electron_neutron_beta_geometric_origin_gate", "diagnostic_checks", "The conventional charged-current kernel is a benchmark that a future independently specified parent must reproduce."),
  edge("worldline_gate_documents_neutron_beta_origin_gap", "research.wheeler_one_electron_quark_spin_gate", "research.electron_neutron_beta_geometric_origin_gate", "documents", "The existing worldline/state-space obstruction is also relevant when particle content changes in beta decay."),
  edge("neutron_beta_documents_cross_scale_gate", "electron.weak.neutron_beta_tree_benchmark", "research.electron_cross_scale_weak_dipole_gate", "documents", "Only neutron rate and defined angular-correlation Jacobian rows are calculated; solar rows remain unfilled."),
];
