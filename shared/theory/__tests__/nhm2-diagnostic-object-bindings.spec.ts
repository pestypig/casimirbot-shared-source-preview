import { describe, expect, it } from "vitest";
import { buildNhm2DiagnosticObjectBindings } from "../nhm2-diagnostic-object-bindings";

describe("NHM2 diagnostic object bindings", () => {
  it("binds scalar diagnostic values for calculator loadouts", () => {
    const context = buildNhm2DiagnosticObjectBindings({
      objectId: "nhm2-diagnostic:test",
      label: "Test diagnostic path",
      t_shift: 1,
      delta_t_lapse: 0.1,
      E: 1,
      V: 2,
      source_required: 1,
      source_available: 0.8,
    });

    expect(context.kind).toBe("nhm2_diagnostic_object");
    expect(context.variableBindings.t_shift).toBe(1);
    expect(context.variableBindings.delta_t_lapse).toBe(0.1);
    expect(context.variableBindings.E).toBe(1);
    expect(context.variableBindings.V).toBe(2);
    expect(context.units.R_source).toBe("J/m^3");
    expect(context.claimBoundaryNotes.join(" ")).toMatch(/do not validate NHM2/i);
  });
});

describe("NHM2 wall density bindings", () => {
  it.each([
    { label: "absent", required: undefined, available: undefined },
    { label: "zero", required: 0, available: 0 },
    { label: "negative", required: -2, available: -3 },
    { label: "partial", required: 4, available: undefined },
  ])("preserves $label diagnostic input without inventing a value", ({ required, available }) => {
    const context = buildNhm2DiagnosticObjectBindings({
      T00_wall_required: required,
      T00_wall_available: available,
    });
    for (const [symbol, value] of [["T00_wall_required", required], ["T00_wall_available", available]] as const) {
      expect(Object.hasOwn(context.variableBindings, symbol)).toBe(value !== undefined);
      expect(context.variableBindings[symbol]).toBe(value);
      expect(context.observables[symbol]).toBe(value ?? null);
      expect(context.units[symbol]).toBe("J/m^3");
    }
    expect(context.source).toBe("manual");
    expect(context.claimBoundaryNotes.join(" ")).toMatch(/do not validate NHM2/i);
  });
});
