// Data-only identities shared by schema construction and presentation presets.
// Keep this module free of scenario/preset imports so schema initialization is acyclic.
export const PHYSICS_GLYPH_PARTICLES = [
  ["u", "u", "Up quark", "quark", "+⅔", "½"], ["c", "c", "Charm quark", "quark", "+⅔", "½"], ["t", "t", "Top quark", "quark", "+⅔", "½"],
  ["d", "d", "Down quark", "quark", "−⅓", "½"], ["s", "s", "Strange quark", "quark", "−⅓", "½"], ["b", "b", "Bottom quark", "quark", "−⅓", "½"],
  ["e", "e⁻", "Electron", "lepton", "−1", "½"], ["mu", "μ⁻", "Muon", "lepton", "−1", "½"], ["tau", "τ⁻", "Tau", "lepton", "−1", "½"],
  ["nue", "νₑ", "Electron neutrino", "lepton", "0", "½"], ["numu", "νμ", "Muon neutrino", "lepton", "0", "½"], ["nutau", "ντ", "Tau neutrino", "lepton", "0", "½"],
  ["photon", "γ", "Photon", "gauge", "0", "1"], ["gluon", "g", "Gluon (8 color components)", "gauge", "0", "1"],
  ["w", "W±", "W boson", "gauge", "±1", "1"], ["z", "Z", "Z boson", "gauge", "0", "1"], ["h", "H", "Higgs boson", "higgs", "0", "0"],
] as const;
export type PhysicsGlyphParticleId = (typeof PHYSICS_GLYPH_PARTICLES)[number][0];
