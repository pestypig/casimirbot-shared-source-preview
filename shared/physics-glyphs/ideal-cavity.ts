/** The existing bounded educational cavity calculation, shared without a display preset. */
export const IDEAL_CAVITY_OPERATOR_ID = "physics-glyphs.casimir";
export const IDEAL_CAVITY_OPERATOR_VERSION = "1";
export function evaluateIdealCavity(separationNm: number) {
  if (!Number.isFinite(separationNm) || separationNm < 100 || separationNm > 1000) {
    throw new Error("physics_glyph_ideal_cavity_domain");
  }
  const a = separationNm * 1e-9, k = Math.PI ** 2 * 1.054571817e-34 * 299792458;
  return { energyPerAreaJm2: -k / (720 * a ** 3), pressurePa: -k / (240 * a ** 4) };
}
