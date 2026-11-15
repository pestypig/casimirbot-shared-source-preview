import { sampledSidecarsSchema,type SampledResult } from "../atomic-response/atomic-samples";
import { z } from "zod";
import { physicsScenarioSchema, PHYSICS_SCENARIO_JSON_SCHEMA } from "./scenario-contracts";
import { SCENARIO_PERSPECTIVES } from "./scenario-catalog";

const finite = () => z.number().finite();
export const physicsGlyphPresetSchema = z.enum(["phase", "atom", "spin", "current", "casimir", "driven", "barrier", "feynman", "scenario"]);
export type PhysicsGlyphPreset = z.infer<typeof physicsGlyphPresetSchema>;
export const physicsGlyphConfigurationSchema = z.discriminatedUnion("preset", [
  z.object({ preset: z.literal("phase"), phaseDeg: finite().min(0).max(360), pathRecord: z.boolean() }).strict(),
  z.object({ preset: z.literal("atom"), element: z.enum(["H", "He", "C", "O", "Fe", "Cu"]) }).strict(),
  z.object({ preset: z.literal("spin"), preparation: z.enum(["up", "transverse", "mixed"]), phaseDeg: finite().min(0).max(360) }).strict(),
  z.object({ preset: z.literal("current"), drift: finite().min(-1).max(1), polarization: finite().min(-1).max(1) }).strict(),
  z.object({ preset: z.literal("casimir"), separationNm: finite().min(100).max(1000) }).strict(),
  z.object({ preset: z.literal("driven"), squeezing: finite().min(0).max(1.5) }).strict(),
  z.object({ preset: z.literal("barrier"), width: finite().min(1).max(6) }).strict(),
  z.object({ preset: z.literal("feynman") }).strict(),
  z.object({ preset: z.literal("scenario"), scenario: physicsScenarioSchema, perspective: z.enum(SCENARIO_PERSPECTIVES) }).strict(),
]).superRefine((c, context) => {
  if (c.preset === "scenario" && !c.scenario.perspectives.includes(c.perspective)) context.addIssue({ code: z.ZodIssueCode.custom, message: "Perspective must belong to the scenario" });
});
export type PhysicsGlyphConfiguration = z.infer<typeof physicsGlyphConfigurationSchema>;

export const physicsGlyphSceneSchema = z.object({
  schema: z.literal("helix.physics_glyph_scene.v1"),
  id: z.string().min(1).max(160),
  revision: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER - 1),
  configuration: physicsGlyphConfigurationSchema,
}).strict();
export type PhysicsGlyphScene = z.infer<typeof physicsGlyphSceneSchema>;

const revision = z.number().int().nonnegative();
export const physicsGlyphCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("inspect") }).strict(),
  z.object({ type: z.literal("load_preset"), expectedRevision: revision, preset: physicsGlyphPresetSchema }).strict(),
  z.object({ type: z.literal("set_parameters"), expectedRevision: revision,
    parameters: z.record(z.union([z.string(), finite(), z.boolean()])), evaluate: z.boolean().default(true) }).strict(),
  z.object({ type: z.literal("evaluate"), expectedRevision: revision }).strict(),
  z.object({ type: z.literal("set_assumption"), expectedRevision: revision, controlId: z.string().min(1).max(80), optionId: z.string().min(1).max(80) }).strict(),
  z.object({ type: z.literal("select_entity"), expectedRevision: revision, entityId: z.string().min(1).max(160) }).strict(),
  z.object({ type: z.literal("compose_scenario"), expectedRevision: revision, scenario: physicsScenarioSchema, perspective: z.enum(SCENARIO_PERSPECTIVES).optional() }).strict(),
]).superRefine((command,context)=>{
  if(command.type==="compose_scenario"&&command.scenario.schema==="helix.physics_scenario.v3"&&!command.scenario.scientificRecord) context.addIssue({code:z.ZodIssueCode.custom,path:["scenario","scientificRecord"],message:"Fresh v3 publication requires the question-first scientific record; legacy documents may be imported for unassessed viewing"});
  if(command.type==="compose_scenario"&&command.scenario.schema==="helix.physics_scenario.v3"&&command.scenario.scientificRecord?.calculations.some(c=>c.execution==="replay-verified-atomic"))context.addIssue({code:z.ZodIssueCode.custom,path:["scenario","scientificRecord","calculations"],message:"Legacy atomic evidence is view/replay only; migrate to neutral internally-replay-verified evidence before new publication"});
});
export type PhysicsGlyphCommand = z.infer<typeof physicsGlyphCommandSchema>;

export type PhysicsGlyphMetric = {
  id: string;
  label: string;
  value: number;
  unit: string;
};
export type PhysicsGlyphResult = {
  schema: "helix.physics_glyph_result.v1";
  sceneId: string;
  sceneRevision: number;
  configurationKey: string;
  inputs: PhysicsGlyphConfiguration;
  operatorId: string;
  operatorVersion: "1";
  representation: "ideal_model" | "reference_configuration" | "schematic" | "qualitative";
  metrics: PhysicsGlyphMetric[];
  assumptions: string[];
  equation: string;
  empirical: false;
  certified: false;
};
export type PhysicsGlyphWorkspace = { scene: PhysicsGlyphScene; result: PhysicsGlyphResult | null; selectedEntityId: string | null; sampledArtifacts?:Record<string,SampledResult>; interpretationStatus?:"needs-reinterpretation" };

// A saved document carries configuration only. Imported result values never acquire authority.
const physicsGlyphDocumentV1Schema = z.object({
  schema: z.literal("helix.physics_glyph_document.v1"),
  configuration: physicsGlyphConfigurationSchema,
}).strict().refine(d => d.configuration.preset !== "scenario" || d.configuration.scenario.schema === "helix.physics_scenario.v1", "New scenarios require their versioned saved document");
export const physicsGlyphDocumentSchema = z.union([z.object({schema:z.literal("helix.physics_glyph_document.v4"),configuration:physicsGlyphConfigurationSchema,sampledArtifacts:sampledSidecarsSchema,interpretationStatus:z.literal("needs-reinterpretation").optional()}).strict().refine(d=>d.configuration.preset==="scenario"&&d.configuration.scenario.schema==="helix.physics_scenario.v3","Sampled bundle requires a v3 scene"),physicsGlyphDocumentV1Schema, z.object({
  schema: z.literal("helix.physics_glyph_document.v2"), configuration: physicsGlyphConfigurationSchema,
}).strict().refine(d => d.configuration.preset !== "scenario" || d.configuration.scenario.schema !== "helix.physics_scenario.v3", "V3 scenarios require a v3 saved document"), z.object({
  schema: z.literal("helix.physics_glyph_document.v3"), configuration: physicsGlyphConfigurationSchema,
}).strict().refine(d => d.configuration.preset === "scenario" && d.configuration.scenario.schema === "helix.physics_scenario.v3", "V3 document requires a v3 scenario")]);

// Shared by the workstation capability manifest and its execution parser.
export const PHYSICS_GLYPH_COMMAND_JSON_SCHEMA = {
  type: "object", additionalProperties: false, required: ["command"],
  properties: { command: { oneOf: [
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision", "controlId", "optionId"], properties: {
      type: { const: "set_assumption" }, expectedRevision: { type: "integer", minimum: 0 }, controlId: { type: "string", minLength: 1, maxLength: 80 }, optionId: { type: "string", minLength: 1, maxLength: 80 },
    } },
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision", "scenario"], properties: {
      type: { const: "compose_scenario" }, expectedRevision: { type: "integer", minimum: 0 }, scenario: PHYSICS_SCENARIO_JSON_SCHEMA,
      perspective: { enum: SCENARIO_PERSPECTIVES },
    } },
    { type: "object", additionalProperties: false, required: ["type"], properties: { type: { const: "inspect" } } },
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision", "preset"], properties: {
      type: { const: "load_preset" }, expectedRevision: { type: "integer", minimum: 0 }, preset: { enum: physicsGlyphPresetSchema.options },
    } },
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision", "parameters"], properties: {
      type: { const: "set_parameters" }, expectedRevision: { type: "integer", minimum: 0 },
      parameters: { type: "object", additionalProperties: { type: ["string", "number", "boolean"] }, description: "Preset-specific fields: phase phaseDeg(0..360),pathRecord; atom element(H,He,C,O,Fe,Cu); spin preparation(up,transverse,mixed),phaseDeg; current drift(-1..1),polarization(-1..1); casimir separationNm(100..1000); driven squeezing(0..1.5); barrier width(1..6). Unknown fields are rejected." },
      evaluate: { type: "boolean", default: true },
    } },
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision"], properties: {
      type: { const: "evaluate" }, expectedRevision: { type: "integer", minimum: 0 },
    } },
    { type: "object", additionalProperties: false, required: ["type", "expectedRevision", "entityId"], properties: {
      type: { const: "select_entity" }, expectedRevision: { type: "integer", minimum: 0 }, entityId: { type: "string", minLength: 1, maxLength: 160 },
    } },
  ] } },
} as const;
