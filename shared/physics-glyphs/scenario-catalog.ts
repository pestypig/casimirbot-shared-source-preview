// Semantic records describe reusable meaning and prerequisites, not a reasoning runtime.
export const SCENARIO_KINDS = ["material", "electron_ensemble", "atomic_core", "interface"] as const;
export const SCENARIO_PERSPECTIVES = ["everyday", "atomic", "quantum", "interaction"] as const;
export const SCENARIO_SOURCES = {
  electromagnetism: { title: "Feynman II.1: Electromagnetism", url: "https://www.feynmanlectures.caltech.edu/II_01.html" },
  exclusion: { title: "Feynman III.4: Identical particles and exclusion", url: "https://www.feynmanlectures.caltech.edu/III_04.html#Ch4-S7" },
  contact: { title: "Feynman II.8: Electrostatic energy", url: "https://www.feynmanlectures.caltech.edu/II_08.html" },
  elasticity: { title: "Feynman II.38: Elasticity", url: "https://www.feynmanlectures.caltech.edu/II_38.html" },
} as const;
type Kind = (typeof SCENARIO_KINDS)[number];
type StateDefinition = { title: string; subjects: readonly Kind[]; values: Record<string, string>;
  intrinsic?: boolean; sourceId: keyof typeof SCENARIO_SOURCES; boundary: string };
export const SCENARIO_STATE_CATALOG = {
  "material.structure": { title: "Material structure", subjects: ["material"], values: { bonded: "Bonded material", unspecified: "Not specified" }, sourceId: "electromagnetism",
    boundary: "A bulk material is not an isolated neutral-atom occupancy diagram." },
  "material.composition": { title: "Material composition", subjects: ["material"], values: { unspecified: "Elemental composition not specified" }, sourceId: "electromagnetism",
    boundary: "The prompt does not identify elements, a crystal, a bonding Hamiltonian or material parameters." },
  "material.net_charge": { title: "Net charge", subjects: ["material"], values: { neutral: "Approximately neutral", unspecified: "Not specified" }, sourceId: "electromagnetism",
    boundary: "Neutral materials still have interacting internal charges; neutrality does not remove electromagnetic interactions." },
  "material.magnetic_order": { title: "Magnetic ordering", subjects: ["material"], values: { unspecified: "Magnetic ordering not specified", unaligned: "No collective alignment assumed" }, sourceId: "exclusion",
    boundary: "No net magnetization is required for ordinary contact resistance. This does not remove fermionic statistics." },
  "electron.statistics": { title: "Electron statistics", subjects: ["electron_ensemble"], values: { fermionic: "Identical fermions; antisymmetric many-electron state" }, intrinsic: true, sourceId: "exclusion",
    boundary: "Exclusion concerns complete one-electron states. Spatial overlap is allowed; it is not a separate Standard Model force." },
  "electron.spin": { title: "Electron intrinsic spin", subjects: ["electron_ensemble"], values: { half: "Spin ½; spin is part of the complete state" }, intrinsic: true, sourceId: "exclusion",
    boundary: "Intrinsic spin does not specify polarization, a measurement outcome or a spinning classical ball." },
  "electron.polarization": { title: "Electron spin polarization", subjects: ["electron_ensemble"], values: { unspecified: "Polarization not specified", unpolarized: "Unpolarized ensemble assumed" }, sourceId: "exclusion",
    boundary: "Unspecified polarization is not evidence of a measured zero polarization." },
  "electron.many_body_state": { title: "Microscopic electronic state", subjects: ["electron_ensemble"], values: { unspecified: "Actual many-electron wavefunction not supplied" }, sourceId: "exclusion",
    boundary: "The composer supplies a qualitative state description, not a solved wavefunction or electronic-structure calculation." },
  "contact.geometry": { title: "Contact stage", subjects: ["interface"], values: { approaching: "Approaching surfaces", touching: "Surface contact", compressed: "Compression before material failure" }, sourceId: "contact",
    boundary: "Stages are a qualitative storyboard, not measured separation, pressure or an energy curve." },
  "material.bulk_compliance": { title: "Bulk response under the stated loading", subjects: ["material"], values: { compliant: "Readily deforms in this loading scenario", stiff: "Relatively small deformation in this loading scenario", unspecified: "Bulk response not specified" }, sourceId: "elasticity",
    boundary: "Relative to the declared loading and geometry, not a universal material constant. Stiff does not mean perfectly rigid. No modulus, strain or failure threshold is calculated." },
  "contact.loading": { title: "Loading regime", subjects: ["interface"], values: { ordinary_push: "Ordinary hand push before damage (qualitative)", unspecified: "Loading not specified" }, sourceId: "elasticity",
    boundary: "No force or contact area is supplied; two declared ordinary pushes are not measured equal loads." },
} as const satisfies Record<string, StateDefinition>;
export type ScenarioStateConcept = keyof typeof SCENARIO_STATE_CATALOG;
type MechanismDefinition = { title: string; explanation: string; participants: readonly Kind[]; requiredStates: readonly ScenarioStateConcept[];
  dependsOn: readonly string[]; sourceIds: readonly (keyof typeof SCENARIO_SOURCES)[]; badgeIds: readonly string[]; boundary: string };
export const SCENARIO_MECHANISM_CATALOG = {
  "electromagnetic.interaction": { title: "Electromagnetic interaction", participants: ["material"], requiredStates: ["material.structure", "material.composition", "material.net_charge"], dependsOn: [],
    explanation: "Electron–nucleus attraction and electron–electron/nucleus–nucleus repulsion contribute to the energy and response of matter, including neutral matter.",
    sourceIds: ["electromagnetism"], badgeIds: ["physics.atomic.electromagnetic_molecular_binding_context"],
    boundary: "A schematic photon mediator does not imply emitted light, literal photon trajectories or a calculated QED amplitude." },
  "quantum.fermionic_statistics": { title: "Fermionic state constraints", participants: ["electron_ensemble"], requiredStates: ["electron.statistics", "electron.spin", "electron.polarization", "electron.many_body_state"], dependsOn: [],
    explanation: "The allowed many-electron state is antisymmetric. Compression changes available states and their energy; opposite-spin electrons may share a spatial orbital.",
    sourceIds: ["exclusion"], badgeIds: ["physics.atomic.pauli_shell_structure"], boundary: "Pauli exclusion is a state constraint, not a hard particle radius or a prohibition on all spatial overlap." },
  "material.bonding": { title: "Bonded material response", participants: ["material"], requiredStates: ["material.structure", "material.composition"], dependsOn: ["electromagnetic.interaction", "quantum.fermionic_statistics"],
    explanation: "Electronic structure and bonding organize matter and transmit deformation and stress through it.", sourceIds: ["electromagnetism", "exclusion"],
    badgeIds: ["physics.atomic.electronic_level_structure_context"], boundary: "Element labels alone do not determine the elastic response of skin, wood, glass or metal." },
  "contact.normal_response": { title: "Ordinary contact resistance", participants: ["interface"], requiredStates: ["contact.geometry"], dependsOn: ["electromagnetic.interaction", "quantum.fermionic_statistics", "material.bonding"],
    explanation: "Under ordinary compression, rearranging the bonded electronic structures costs energy and produces a resisting normal response. Stronger loading can deform or damage the materials.",
    sourceIds: ["contact", "electromagnetism", "exclusion"], badgeIds: [], boundary: "No material-specific force, pressure, stiffness, penetration threshold or tunneling probability is calculated." },
  "magnetic.collective_alignment": { title: "Collective magnetic alignment", participants: ["material"], requiredStates: ["material.magnetic_order"], dependsOn: [],
    explanation: "Collective magnetic ordering is not required to explain ordinary hand/table contact. It is distinct from intrinsic electron spin and fermionic statistics.",
    sourceIds: ["exclusion"], badgeIds: [], boundary: "Not required is not a measurement of absent magnetism, and does not make spin irrelevant." },
  "material.bulk_deformation": { title: "Bulk deformation and compliance", participants: ["material"], requiredStates: ["material.structure", "material.composition", "material.bulk_compliance"], dependsOn: ["material.bonding", "contact.normal_response"],
    explanation: "Bulk shape can change while neighboring constituents continue to resist excessive interpenetration. Bonding, material architecture and geometry affect compliance. A compliant body deforms readily under the declared push; a stiffer body deforms less and can still bend or fail under stronger loading.",
    sourceIds: ["elasticity", "electromagnetism", "exclusion"], badgeIds: ["physics.atomic.electronic_level_structure_context"], boundary: "Compliance is declared, not inferred from a name or computed from particle identities. No particular foam, fiber, pore structure, modulus, displacement or damage threshold is asserted." },
} as const satisfies Record<string, MechanismDefinition>;
export type ScenarioMechanismConcept = keyof typeof SCENARIO_MECHANISM_CATALOG;

export function inspectPhysicsScenarioCatalog(query = "") {
  const term = query.trim().toLowerCase();
  const matches = (id: string, value: unknown) => !term || `${id} ${JSON.stringify(value)}`.toLowerCase().includes(term);
  return { schema: "helix.physics_scenario_catalog.v1" as const,
    objectKinds: SCENARIO_KINDS, materialDepictions: ["hand", "slab", "block"], perspectives: SCENARIO_PERSPECTIVES,
    compositionScope: "Qualitative bonded-matter scenarios. Up to four contact interfaces may compare explicit contactPair {from,to} bindings on interface objects. Single-pair legacy scenarios remain supported. Bulk compliance and loading must be declared; no material-specific force or strain is calculated. Other physical domains require further registered concepts/operators.",
    classificationRules: {
      known: "Intrinsic particle facts require catalog provenance. Scenario-specific known facts require user_supplied provenance and remain unauthenticated declarations.",
      assumed: "Use assumption provenance; an assumption is not a measured state.",
      unknown: "Use valueId=unspecified, classification=unknown and provenance=unspecified. Unknown is not measured zero.",
      not_required: "Declare not_required on a mechanism, while retaining unknown or known facts about its participants. Do not mark intrinsic spin as unnecessary to remove quantum statistics.",
    },
    relationshipRules: ["has_part joins a material to an electronic ensemble or composite atomic cores", "each electronic ensemble and atomic core has one material owner", "each contacts pair binds exactly one interface; multiple interfaces require explicit contactPair {from,to} on every interface object", "contactPair from is the pressing body and to the supporting body; cases are alternatives, not necessarily simultaneous contacts", "every electronic ensemble declares spin, statistics, polarization and microscopic-state status", "bulk_deformation participants need declared bulk_compliance, a bound contact interface and its loading state"],
    states: Object.entries(SCENARIO_STATE_CATALOG).filter(([id, value]) => matches(id, value)).map(([id, value]) => ({ id, ...value })),
    mechanisms: Object.entries(SCENARIO_MECHANISM_CATALOG).filter(([id, value]) => matches(id, value)).map(([id, value]) => ({ id, ...value })),
    sources: SCENARIO_SOURCES, compositionProcedure: ["Declare the question and objects", "Inspect applicable mechanisms and their required states", "Classify each state and supply its provenance", "Include mechanism dependencies and unknown details", "Validate the document", "Publish with compose_scenario and the current scene revision"],
    representation: "qualitative" as const, calculationExecuted: false as const, sourceIdentityAuthenticated: false as const,
    glyphStory: { schema: "helix.quantum_glyph_story.v1", initialDisplay: "Registered quantum particle glyphs only; one user-paced unfolding path",
      composition: "Optional scenario.story selects relevant mechanismIds in dependency order, a hingeMechanismId from that list, and material placements {objectId,x,y} in [0,1]. Compose a fresh score for each question; never infer a new mechanism from a visual mark.",
      marks: { face: "registered particle identity; representative, not a particle count", wave: "schematic electromagnetic coupling, not a photon trajectory", bracket: "fermionic state constraint, not a force particle", enclosure: "material grouping, not a hard atomic boundary", hinge: "host-selected explanatory focus, not a proven quantum-to-classical reduction" },
      placementMeaning: "Normalized display coordinates, no physical units", details: "States and provenance remain behind inspection; they are not removed from the document" },
    assistant_answer: false as const, terminal_eligible: false as const, raw_content_included: false as const };
}
