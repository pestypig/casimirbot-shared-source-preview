import { z } from "zod";
import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";

const finite = () => z.number().finite();
const state = z.object({ n: z.number().int().min(1).max(8), l: z.number().int().min(0).max(7), m: z.number().int().min(-7).max(7), spin: z.union([z.literal(-0.5), z.literal(0.5)]) }).strict().superRefine((s, c) => {
  if (s.l >= s.n || Math.abs(s.m) > s.l) c.addIssue({ code: "custom", message: "Require l<n and |m|<=l" });
});
const tableState = z.object({ configuration: z.enum(["1s2p-1P", "1s2-1S"]), J: z.union([z.literal(0), z.literal(1)]), m: z.null() }).strict();
export const atomicRequestSchema = z.object({
  schema: z.literal("super-model.atomic-request.v1"),
  atomicNumber: z.number().int().min(1).max(118), ionCharge: z.number().int().min(-8).max(118), electronCount: z.number().int().min(0).max(126),
  mass: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("isotope"), id: z.enum(["H-1", "He-4"]) }).strict(),
    z.object({ kind: z.literal("declared_nucleus"), kg: finite().min(1e-28).max(1e-23), label: z.string().trim().min(1).max(100) }).strict(),
  ]),
  provider: z.enum(["coulomb-e1", "nist-he-i"]),
  initial: z.union([state, tableState]), final: z.union([state, tableState]),
  preparation: z.object({ basis: z.enum(["uncoupled-Lm-spin", "unresolved-Jm"]), axis: z.tuple([finite(), finite(), finite()]) }).strict(),
  multipole: z.enum(["E1", "M1", "E2"]), couplingScale: finite().min(0).max(1),
  com: z.object({ model: z.literal("free-gaussian-narrow-packet"), sigmaXM: finite().min(1e-12).max(1e-3) }).strict(),
  detector: z.object({ radiusM: finite().min(1e-6).max(1e6), thetaLowRad: finite().min(0).max(Math.PI), thetaHighRad: finite().min(0).max(Math.PI), phiWidthRad: finite().min(0).max(2*Math.PI), efficiency: finite().min(0).max(1), gateStartS: finite().min(0).max(1), gateEndS: finite().min(0).max(1) }).strict(),
  units: z.literal("SI"), specificsOrigin: z.enum(["user", "AI", "example"]),
}).strict().superRefine((r, c) => {
  const issue = (message: string) => c.addIssue({ code: "custom", message });
  if (r.atomicNumber-r.ionCharge !== r.electronCount) issue("Charge/electron count mismatch");
  if (r.provider === "coulomb-e1" && (!("n" in r.initial) || !("n" in r.final) || r.preparation.basis !== "uncoupled-Lm-spin")) issue("Coulomb provider requires uncoupled orbital states");
  if (r.provider === "nist-he-i" && (!("configuration" in r.initial) || !("configuration" in r.final) || r.initial.configuration !== "1s2p-1P" || r.initial.J !== 1 || r.final.configuration !== "1s2-1S" || r.final.J !== 0 || r.preparation.basis !== "unresolved-Jm")) issue("Pinned helium provider requires 1s2p singlet P J=1 -> 1s² singlet S J=0; m unresolved");
  if (r.mass.kind === "isotope" && r.atomicNumber !== (r.mass.id === "H-1" ? 1 : 2)) issue("Isotope/element mismatch");
  if (Math.abs(Math.hypot(...r.preparation.axis)-1)>1e-10) issue("Quantization axis must be a unit vector");
  if (r.detector.thetaLowRad>r.detector.thetaHighRad || r.detector.gateStartS>r.detector.gateEndS) issue("Reversed detector interval");
});
export type AtomicRequest = z.infer<typeof atomicRequestSchema>;
export const ATOMIC_OPERATOR = "super-model.coulomb-e1/1.0.0";
export function atomicHash(value: unknown): string {
  const canonical = JSON.stringify(value, (_k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v);
  return bytesToHex(sha256(new TextEncoder().encode(canonical)));
}
export const ELEMENT_SYMBOLS = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
export function defaultAtomicRequest(): AtomicRequest {
  return { schema: "super-model.atomic-request.v1", atomicNumber: 1, ionCharge: 0, electronCount: 1, mass: { kind: "isotope", id: "H-1" }, provider: "coulomb-e1",
    initial: { n: 2, l: 1, m: 0, spin: 0.5 }, final: { n: 1, l: 0, m: 0, spin: 0.5 }, preparation: { basis: "uncoupled-Lm-spin", axis: [0,0,1] }, multipole: "E1", couplingScale: 1,
    com: { model: "free-gaussian-narrow-packet", sigmaXM: 1e-7 }, detector: { radiusM: 1, thetaLowRad: Math.PI/2-.1, thetaHighRad: Math.PI/2+.1, phiWidthRad: .2, efficiency: .65, gateStartS: 0, gateEndS: 1e-8 }, units: "SI", specificsOrigin: "example" };
}
