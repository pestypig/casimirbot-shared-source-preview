import { z } from "zod";

const blockPosition = z.object({
  x: z.number().int().min(-30_000_000).max(30_000_000),
  y: z.number().int().min(-2_048).max(2_048),
  z: z.number().int().min(-30_000_000).max(30_000_000),
}).strict();

const blockRegion = z.object({
  from: blockPosition,
  to: blockPosition,
  expected_block: z.string().regex(/^[a-z0-9_.-]+:[a-z0-9_./-]+$/u).max(160),
}).strict();

/** A finite owner-reviewed outcome, never a Minecraft action grant. Every
 * declared cell must be independently observed before a completion claim. */
export const helixNativeReviewedBuildPlanSchema = z.object({
  schema: z.literal("helix.native_reviewed_build_plan.v1"),
  regions: z.array(blockRegion).min(1).max(16),
}).strict().superRefine((plan, ctx) => {
  let totalCells = 0;
  for (const [index, region] of plan.regions.entries()) {
    if (["x", "y", "z"].some(axis => region.from[axis as "x" | "y" | "z"] >
      region.to[axis as "x" | "y" | "z"])) {
      ctx.addIssue({ code: "custom", path: ["regions", index],
        message: "Region corners must be inclusive minimum and maximum positions." });
      continue;
    }
    if (region.to.x - region.from.x + 1 > 15 ||
        region.to.z - region.from.z + 1 > 15 ||
        region.to.y - region.from.y + 1 > 33) {
      ctx.addIssue({ code: "custom", path: ["regions", index],
        message: "One region must fit within a single bounded Fabric survey." });
      continue;
    }
    const cells = (region.to.x - region.from.x + 1) *
      (region.to.y - region.from.y + 1) *
      (region.to.z - region.from.z + 1);
    totalCells += cells;
    if (totalCells > 4_096) {
      ctx.addIssue({ code: "custom", path: ["regions"],
        message: "The reviewed plan may cover at most 4096 cells." });
      break;
    }
    for (let prior = 0; prior < index; prior++) {
      const other = plan.regions[prior];
      if (["x", "y", "z"].every(axis => {
        const coordinate = axis as "x" | "y" | "z";
        return region.from[coordinate] <= other.to[coordinate] &&
          other.from[coordinate] <= region.to[coordinate];
      })) {
        ctx.addIssue({ code: "custom", path: ["regions", index],
          message: "Reviewed regions may not overlap." });
        break;
      }
    }
  }
});

export type HelixNativeReviewedBuildPlan = z.infer<
  typeof helixNativeReviewedBuildPlanSchema>;
