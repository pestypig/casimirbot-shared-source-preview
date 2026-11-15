import { z } from "zod";

const identity = z.string().regex(/^[a-z][a-z0-9_.-]{0,79}$/);
/** A presentation score references existing semantics; it cannot introduce physics. */
export const quantumGlyphStorySchema = z.object({
  schema: z.literal("helix.quantum_glyph_story.v1"),
  mechanismIds: z.array(identity).min(1).max(12),
  hingeMechanismId: identity,
  placements: z.array(z.object({ objectId: identity, x: z.number().finite().min(0).max(1), y: z.number().finite().min(0).max(1) }).strict()).max(12).optional(),
}).strict();
