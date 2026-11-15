import { validateAtomicResult } from "../atomic-emission/operator";
import type { PhysicsGenerationRecord } from "./generation-record";

/** Explicit compatibility for frozen early records; new evidence uses the neutral full-result contract. */
export function atomicGenerationContextMatches(atomic: PhysicsGenerationRecord["atomic"], request: any) {
  const stateMatches = (record: NonNullable<PhysicsGenerationRecord["atomic"]>["initial"], state: any) => record && state && (typeof state.configuration === "string"
    ? record.configuration === state.configuration && record.J === state.J && record.mJ === state.m && [record.n,record.l,record.m,record.spin].every(v=>v===null)
    : ["n", "l", "m", "spin"].every(k => (record as any)[k] === state[k]));
  return Boolean(atomic && atomic.atomicNumber === request.atomicNumber && atomic.ionCharge === request.ionCharge && atomic.electronCount === request.electronCount
    && stateMatches(atomic.initial, request.initial) && stateMatches(atomic.final, request.final)
    && JSON.stringify(atomic.axis) === JSON.stringify(request.preparation.axis)
    && (typeof request.initial.configuration !== "string" || atomic.preparationBasis === request.preparation.basis)
    && (request.mass.kind === "isotope" ? atomic.isotope === request.mass.id : atomic.massModel === request.mass.label));
}
export function legacyAtomicGenerationEvidenceIssues(c: PhysicsGenerationRecord["calculations"][number], atomic: PhysicsGenerationRecord["atomic"]) {
  const issues: string[] = [];
  try {
    const request = JSON.parse(c.inputJSON ?? "null"), result = JSON.parse(c.outputJSON ?? "null");
    if (!validateAtomicResult(result, request) || result.operator !== c.operator || !c.operator.endsWith(`/${c.version}`) || result.resultHash !== c.receiptHash || result.status !== "calculated") issues.push("atomic_calculation_replay_mismatch");
    if (!atomicGenerationContextMatches(atomic, request)) issues.push("atomic_evidence_state_mismatch");
  } catch { issues.push("atomic_calculation_malformed"); }
  return issues;
}
