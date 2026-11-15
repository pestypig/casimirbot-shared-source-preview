import { verifyAtomicScientificEvidence } from "./evidence-atomic";
import { verifyIdealCavityScientificEvidence } from "./evidence-ideal-cavity";
import { verifyHydrogenGasScientificEvidence } from "./evidence-hydrogen-gas";
import { rejectScientificEvidence, scientificEvidenceEnvelopeSchema, type ScientificEvidenceVerifier } from "./evidence-contracts";

/** Fixed already-admitted model adapters only. A document cannot install or select executable code. */
export const verifyAdmittedScientificEvidence: ScientificEvidenceVerifier = input => {
  const parsed = scientificEvidenceEnvelopeSchema.safeParse(input);
  if (!parsed.success) return rejectScientificEvidence("invalid", "malformed_bounded_evidence_envelope");
  const e = parsed.data;
  if (e.operatorId === "physics-glyphs.casimir") return verifyIdealCavityScientificEvidence(e);
  if (e.operatorId === "physics.atomic.hydrogen-gas-response") return verifyHydrogenGasScientificEvidence(e);
  if (["super-model.coulomb-e1/1.0.0", "super-model.nist-he-i/1.0.0"].includes(e.operatorId)) return verifyAtomicScientificEvidence(e);
  return rejectScientificEvidence("unsupported", "operator_not_admitted_for_scientific_record_replay");
};
