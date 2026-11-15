import type { TheoryBadgeEquationV1, TheoryBadgeGraphV1 } from "../contracts/theory-badge-graph.v1";

export const THEORY_MONOMIAL_PROPOSER_VERSION = "theory-monomial-proposer/v1" as const;
export const THEORY_MONOMIAL_SUBSTITUTION_VERSION = "theory-monomial-substitution/v1" as const;
export const THEORY_RADICAL_SUBSTITUTION_VERSION = "theory-radical-substitution/v1" as const;
export const THEORY_EXPONENTIAL_HAZARD_VERSION = "theory-exponential-hazard/v1" as const;

type Binding = NonNullable<TheoryBadgeEquationV1["generativeContext"]>["canonicalBindings"][number];
type Powers = Map<string, number>;
type Monomial = { coefficient: number; powers: Powers };
type ParsedRelation = {
  badgeId: string;
  equationId: string;
  output: Binding;
  coefficient: number;
  factors: Powers;
  bindings: Map<string, Binding>;
  context: NonNullable<TheoryBadgeEquationV1["generativeContext"]>;
  assumptions: string[];
  sourceRefs: string[];
  expression: string;
  observable: { id: string; operationalDefinitionRef: string; responseModelRef: string | null } | null;
};

export type TheoryMonomialProposalV1 = {
  status: "formal_model_identity_candidate_not_empirical_evidence";
  operatorVersion: typeof THEORY_MONOMIAL_PROPOSER_VERSION;
  sourceEquations: Array<{ badgeId: string; equationId: string }>;
  sourceExpressions: string[];
  registeredDirectEdgeIds: string[];
  outputObservables: Array<{ badgeId: string; observableId: string;
    operationalDefinitionRef: string; responseModelRef: string | null }>;
  parentModelId: string;
  stateId: string;
  validityDomainId: string;
  outputPowers: Array<{ canonicalQuantityId: string; symbol: string; power: number }>;
  coefficient: number;
  remainingFactors: Array<{ canonicalQuantityId: string; power: number }>;
  eliminatedCanonicalQuantityIds: string[];
  derivedExpression: string;
  resultDimensionSignature: string;
  assumptions: string[];
  sourceRefs: string[];
  approximationErrorExpressions: string[];
  requiredChecks: string[];
};

export type TheoryMonomialSubstitutionV1 = {
  status: "formal_model_identity_candidate_not_empirical_evidence";
  operatorVersion: typeof THEORY_MONOMIAL_SUBSTITUTION_VERSION;
  sourceEquations: Array<{ badgeId: string; equationId: string }>;
  sourceExpressions: string[];
  registeredDependencyEdgeIds: string[];
  parentModelId: string;
  stateId: string;
  validityDomainId: string;
  substitutedCanonicalQuantityId: string;
  outputCanonicalQuantityId: string;
  coefficient: number;
  remainingFactors: Array<{ canonicalQuantityId: string; power: number }>;
  derivedExpression: string;
  resultDimensionSignature: string;
  assumptions: string[];
  sourceRefs: string[];
  approximationErrorExpressions: string[];
  requiredChecks: string[];
};

/** One principal square root consumed exactly twice by a downstream monomial. */
export type TheoryRadicalSubstitutionV1 = {
  status: "formal_model_identity_candidate_not_empirical_evidence";
  operatorVersion: typeof THEORY_RADICAL_SUBSTITUTION_VERSION;
  sourceEquations: Array<{ badgeId: string; equationId: string }>;
  sourceExpressions: string[];
  registeredDependencyEdgeIds: string[];
  parentModelId: string; stateId: string; validityDomainId: string;
  squaredCanonicalQuantityId: string; outputCanonicalQuantityId: string;
  coefficient: number;
  remainingFactors: Array<{ canonicalQuantityId: string; power: number }>;
  derivedExpression: string; resultDimensionSignature: string;
  derivationSteps: Array<{ operation: "square_both_sides" | "substitute" | "collect_powers"; expression: string }>;
  assumptions: string[]; sourceRefs: string[];
  approximationErrorExpressions: string[]; requiredChecks: string[];
};

const addPower = (powers: Powers, id: string, power: number): void => {
  powers.set(id, (powers.get(id) ?? 0) + power);
};

const multiply = (left: Monomial, right: Monomial, rightPower = 1): Monomial => {
  const powers = new Map(left.powers);
  for (const [id, power] of right.powers) addPower(powers, id, rightPower * power);
  return { coefficient: left.coefficient * right.coefficient ** rightPower, powers };
};

/** Intentionally small grammar: numbers, identifiers, *, /, parentheses, and integer powers. */
function parseMonomial(expression: string): Monomial | null {
  const compact = expression.replace(/\s+/g, "");
  const tokens = compact.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z_0-9]*|[*/^()+-]/g);
  if (!tokens || tokens.join("") !== compact) return null;
  let cursor = 0;
  const atom = (): Monomial | null => {
    let sign = 1;
    while (tokens[cursor] === "+" || tokens[cursor] === "-") {
      if (tokens[cursor] === "-") sign *= -1;
      cursor++;
    }
    const token = tokens[cursor++];
    if (!token) return null;
    let value: Monomial | null;
    if (token === "(") {
      value = product();
      if (tokens[cursor++] !== ")") return null;
    } else if (/^[A-Za-z_][A-Za-z_0-9]*$/.test(token)) {
      value = { coefficient: 1, powers: new Map([[token, 1]]) };
    } else if (/^(?:\d|\.\d)/.test(token)) {
      value = { coefficient: Number(token), powers: new Map() };
    } else return null;
    if (!value || !Number.isFinite(value.coefficient) || value.coefficient === 0) return null;
    if (tokens[cursor] === "^") {
      cursor++;
      const sign = tokens[cursor] === "-" ? (cursor++, -1) : tokens[cursor] === "+" ? (cursor++, 1) : 1;
      const exponentToken = tokens[cursor++];
      const exponent = sign * Number(exponentToken);
      if (!exponentToken || !/^\d+$/.test(exponentToken) || !Number.isSafeInteger(exponent) || Math.abs(exponent) > 16) return null;
      value = { coefficient: value.coefficient ** exponent,
        powers: new Map([...value.powers].map(([id, power]) => [id, power * exponent])) };
    }
    value.coefficient *= sign;
    return value;
  };
  const product = (): Monomial | null => {
    let value = atom();
    if (!value) return null;
    while (tokens[cursor] === "*" || tokens[cursor] === "/") {
      const operator = tokens[cursor++];
      const next = atom();
      if (!next) return null;
      value = multiply(value, next, operator === "/" ? -1 : 1);
    }
    return value;
  };
  const parsed = product();
  return parsed && cursor === tokens.length && Number.isFinite(parsed.coefficient) && parsed.coefficient !== 0
    ? parsed : null;
}

/** Syntax-only inventory aid. Eligibility here does not establish a valid physical context. */
export function inspectTheoryMonomialEquationShape(equation: TheoryBadgeEquationV1):
  "eligible_syntax_only" | "non_scalar_or_missing_expression" | "unsupported_lhs" |
  "unsupported_rhs" | "declared_input_mismatch" | "multiple_outputs" {
  if (equation.operatorKind !== "scalar_expression" || !equation.computableExpression)
    return "non_scalar_or_missing_expression";
  if (equation.outputSymbols.length !== 1) return "multiple_outputs";
  const parts = equation.computableExpression.split("=");
  if (parts.length !== 2 || parts[0].trim() !== equation.outputSymbols[0]) return "unsupported_lhs";
  const parsed = parseMonomial(parts[1]);
  if (!parsed) return "unsupported_rhs";
  const used = [...parsed.powers].filter(([, power]) => power !== 0).map(([symbol]) => symbol).sort();
  return JSON.stringify(used) === JSON.stringify([...equation.inputSymbols].sort())
    ? "eligible_syntax_only" : "declared_input_mismatch";
}

const baseDimensions = ["M", "L", "T", "Theta", "I", "N", "J"] as const;
function parseDimension(signature: string): Powers | null {
  if (signature === "1") return new Map();
  const powers = new Map<string, number>();
  for (const part of signature.trim().split(/\s+/)) {
    const match = /^(Theta|M|L|T|I|N|J)(?:\^(-?\d+))?$/.exec(part);
    if (!match || !baseDimensions.includes(match[1] as typeof baseDimensions[number])) return null;
    if (powers.has(match[1])) return null;
    powers.set(match[1], match[2] ? Number(match[2]) : 1);
  }
  return powers;
}

function dimensionSignature(powers: Powers): string {
  return baseDimensions.filter((base) => (powers.get(base) ?? 0) !== 0)
    .map((base) => `${base}${powers.get(base) === 1 ? "" : `^${powers.get(base)}`}`).join(" ") || "1";
}

function sameBinding(left: Binding, right: Binding): boolean {
  return left.canonicalQuantityId === right.canonicalQuantityId &&
    left.dimensionSignature === right.dimensionSignature && left.unit === right.unit &&
    left.coordinateFrame === right.coordinateFrame;
}

/** Narrow, scale-one SI algebra. Unknown or scaled units require an explicit conversion operator. */
function parseSiUnit(unit: string | null): Powers | null {
  if (unit === null || unit === "1") return new Map();
  const symbols: Record<string, Powers> = {
    kg: new Map([["kg", 1]]), m: new Map([["m", 1]]), s: new Map([["s", 1]]),
    A: new Map([["A", 1]]), K: new Map([["K", 1]]), mol: new Map([["mol", 1]]),
    cd: new Map([["cd", 1]]),
    J: new Map([["kg", 1], ["m", 2], ["s", -2]]),
    N: new Map([["kg", 1], ["m", 1], ["s", -2]]),
    Pa: new Map([["kg", 1], ["m", -1], ["s", -2]]),
    W: new Map([["kg", 1], ["m", 2], ["s", -3]]),
    Hz: new Map([["s", -1]]), C: new Map([["A", 1], ["s", 1]]),
  };
  const result = new Map<string, number>();
  const portions = unit.split("/");
  for (let index = 0; index < portions.length; index++) {
    const tokens = portions[index].trim().split(/[\s*]+/).filter(Boolean);
    if (!tokens.length) return null;
    for (const token of tokens) {
      if (token === "1") continue;
      const match = /^([A-Za-z]+)(?:\^(-?\d+))?$/.exec(token);
      const base = match && symbols[match[1]];
      if (!base) return null;
      const power = (match![2] ? Number(match![2]) : 1) * (index === 0 ? 1 : -1);
      if (!Number.isSafeInteger(power)) return null;
      for (const [symbol, exponent] of base) addPower(result, symbol, exponent * power);
    }
  }
  return result;
}

function sameSiUnitAlgebra(relation: ParsedRelation): boolean {
  const output = parseSiUnit(relation.output.unit);
  if (!output) return false;
  const factors = new Map<string, number>();
  for (const [id, exponent] of relation.factors) {
    const binding = relation.bindings.get(id);
    if (!binding || binding.coordinateFrame !== relation.output.coordinateFrame) return false;
    const unit = parseSiUnit(binding.unit);
    if (!unit) return false;
    for (const [symbol, power] of unit) addPower(factors, symbol, exponent * power);
  }
  const keys = new Set([...output.keys(), ...factors.keys()]);
  return [...keys].every((key) => (output.get(key) ?? 0) === (factors.get(key) ?? 0));
}

function parseRelation(badge: TheoryBadgeGraphV1["badges"][number], equation: TheoryBadgeEquationV1): ParsedRelation | null {
  const context = equation.generativeContext;
  if (!context || context.operatorRef !== THEORY_MONOMIAL_PROPOSER_VERSION ||
    equation.operatorKind !== "scalar_expression" || !equation.computableExpression ||
    equation.outputSymbols.length !== 1) return null;
  const parts = equation.computableExpression.split("=");
  if (parts.length !== 2 || parts[0].trim() !== equation.outputSymbols[0]) return null;
  const parsed = parseMonomial(parts[1]);
  if (!parsed) return null;
  const bindings = new Map(context.canonicalBindings.map((binding) => [binding.symbol, binding]));
  const output = bindings.get(equation.outputSymbols[0]);
  if (!output || !parseDimension(output.dimensionSignature)) return null;
  const used = [...parsed.powers].filter(([, power]) => power !== 0).map(([symbol]) => symbol).sort();
  if (JSON.stringify(used) !== JSON.stringify([...equation.inputSymbols].sort())) return null;
  const factors = new Map<string, number>();
  const dimensions = new Map<string, number>();
  for (const [symbol, power] of parsed.powers) {
    if (power === 0) continue;
    const binding = bindings.get(symbol);
    const dimension = binding && parseDimension(binding.dimensionSignature);
    if (!binding || !dimension) return null;
    addPower(factors, binding.canonicalQuantityId, power);
    for (const [base, exponent] of dimension) addPower(dimensions, base, power * exponent);
  }
  if (dimensionSignature(dimensions) !== dimensionSignature(parseDimension(output.dimensionSignature)!)) return null;
  return {
    badgeId: badge.id, equationId: equation.id, output, coefficient: parsed.coefficient,
    factors, bindings: new Map(context.canonicalBindings.map((binding) => [binding.canonicalQuantityId, binding])),
    context, assumptions: badge.assumptions, expression: equation.computableExpression,
    sourceRefs: badge.sourceRefs.map((source) => source.path ?? source.id ?? "").filter(Boolean),
    observable: badge.observables?.find((item) => item.symbol === output.symbol) ?? null,
  };
}

const gcd = (a: number, b: number): number => b === 0 ? Math.abs(a) : gcd(b, a % b);

function combine(left: ParsedRelation, right: ParsedRelation): TheoryMonomialProposalV1[] {
  if (left.context.parentModelId !== right.context.parentModelId ||
    left.context.stateId !== right.context.stateId ||
    left.context.validityDomainId !== right.context.validityDomainId ||
    left.output.canonicalQuantityId === right.output.canonicalQuantityId) return [];
  const candidates: TheoryMonomialProposalV1[] = [];
  const seen = new Set<string>();
  for (const [id, a] of left.factors) {
    const b = right.factors.get(id);
    const leftBinding = left.bindings.get(id);
    const rightBinding = right.bindings.get(id);
    if (!a || !b || !leftBinding || !rightBinding || !sameBinding(leftBinding, rightBinding)) continue;
    const divisor = gcd(Math.abs(a), Math.abs(b));
    let leftPower = b / divisor;
    let rightPower = -a / divisor;
    if (leftPower < 0) { leftPower *= -1; rightPower *= -1; }
    if (Math.abs(leftPower) > 16 || Math.abs(rightPower) > 16) continue;
    const key = `${leftPower}:${rightPower}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const factorPowers = new Map<string, number>();
    for (const [quantityId, power] of left.factors) addPower(factorPowers, quantityId, power * leftPower);
    for (const [quantityId, power] of right.factors) {
      const first = left.bindings.get(quantityId);
      const second = right.bindings.get(quantityId);
      if (first && second && !sameBinding(first, second)) return [];
      addPower(factorPowers, quantityId, power * rightPower);
    }
    const eliminated = [...factorPowers].filter(([quantityId, power]) => power === 0 &&
      left.factors.has(quantityId) && right.factors.has(quantityId)).map(([quantityId]) => quantityId).sort();
    if (eliminated.length === 0) continue;
    const remaining = [...factorPowers].filter(([, power]) => power !== 0)
      .map(([canonicalQuantityId, power]) => ({ canonicalQuantityId, power }))
      .sort((x, y) => x.canonicalQuantityId.localeCompare(y.canonicalQuantityId));
    const coefficient = left.coefficient ** leftPower * right.coefficient ** rightPower;
    if (!Number.isFinite(coefficient) || coefficient === 0) continue;
    const resultDimension = new Map<string, number>();
    for (const [relation, power] of [[left, leftPower], [right, rightPower]] as const) {
      for (const [base, exponent] of parseDimension(relation.output.dimensionSignature)!) {
        addPower(resultDimension, base, power * exponent);
      }
    }
    const factorDimension = new Map<string, number>();
    for (const factor of remaining) {
      const binding = left.bindings.get(factor.canonicalQuantityId) ?? right.bindings.get(factor.canonicalQuantityId);
      if (!binding) return [];
      for (const [base, exponent] of parseDimension(binding.dimensionSignature)!) {
        addPower(factorDimension, base, factor.power * exponent);
      }
    }
    if (dimensionSignature(resultDimension) !== dimensionSignature(factorDimension)) continue;
    const leftSide = `${left.output.canonicalQuantityId}^${leftPower} * ${right.output.canonicalQuantityId}^${rightPower}`;
    const rightSide = [String(coefficient), ...remaining.map((factor) =>
      `${factor.canonicalQuantityId}^${factor.power}`)].join(" * ");
    candidates.push({
      status: "formal_model_identity_candidate_not_empirical_evidence",
      operatorVersion: THEORY_MONOMIAL_PROPOSER_VERSION,
      sourceEquations: [{ badgeId: left.badgeId, equationId: left.equationId },
        { badgeId: right.badgeId, equationId: right.equationId }],
      sourceExpressions: [left.expression, right.expression],
      registeredDirectEdgeIds: [],
      outputObservables: [left, right].flatMap((relation) => relation.observable ? [{
        badgeId: relation.badgeId, observableId: relation.observable.id,
        operationalDefinitionRef: relation.observable.operationalDefinitionRef,
        responseModelRef: relation.observable.responseModelRef,
      }] : []),
      parentModelId: left.context.parentModelId, stateId: left.context.stateId,
      validityDomainId: left.context.validityDomainId,
      outputPowers: [{ canonicalQuantityId: left.output.canonicalQuantityId, symbol: left.output.symbol, power: leftPower },
        { canonicalQuantityId: right.output.canonicalQuantityId, symbol: right.output.symbol, power: rightPower }],
      coefficient, remainingFactors: remaining, eliminatedCanonicalQuantityIds: eliminated,
      derivedExpression: `${leftSide} = ${rightSide}`,
      resultDimensionSignature: dimensionSignature(resultDimension),
      assumptions: [...new Set([...left.assumptions, ...right.assumptions])],
      sourceRefs: [...new Set([...left.sourceRefs, ...right.sourceRefs])],
      approximationErrorExpressions: [...new Set([
        left.context.approximationErrorExpression, right.context.approximationErrorExpression,
      ].filter((item): item is string => Boolean(item)))],
      requiredChecks: [
        "same_prepared_state_and_parameter_values",
        "validity_domain_and_boundary_overlap",
        ...(left.context.approximationErrorExpression || right.context.approximationErrorExpression
          ? ["propagate_approximation_errors"] : []),
        "independent_output_observables_and_falsifier",
        "source_and_experimental_review_before_graph_registration",
      ],
    });
  }
  return candidates.sort((a, b) => b.eliminatedCanonicalQuantityIds.length - a.eliminatedCanonicalQuantityIds.length ||
    a.remainingFactors.length - b.remainingFactors.length ||
    a.outputPowers.map((item) => item.power).join(",").localeCompare(b.outputPowers.map((item) => item.power).join(",")));
}

/** Searches registered equations only; outputs are review candidates and never graph edges. */
export function proposeTheoryMonomialConnections(args: {
  graph: TheoryBadgeGraphV1; selectedBadgeIds: string[]; limit?: number;
}): TheoryMonomialProposalV1[] {
  const selected = new Set(args.selectedBadgeIds);
  const all = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseRelation(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const byContext = new Map<string, ParsedRelation[]>();
  const contextKey = (relation: ParsedRelation) => JSON.stringify([
    relation.context.parentModelId, relation.context.stateId, relation.context.validityDomainId,
  ]);
  for (const relation of all) {
    const key = contextKey(relation);
    const bucket = byContext.get(key) ?? [];
    bucket.push(relation);
    byContext.set(key, bucket);
  }
  const proposals: TheoryMonomialProposalV1[] = [];
  const seenPairs = new Set<string>();
  for (const left of all.filter((relation) => selected.has(relation.badgeId))) {
    for (const right of byContext.get(contextKey(left)) ?? []) {
      if (left === right) continue;
      const key = [left.badgeId + ":" + left.equationId, right.badgeId + ":" + right.equationId].sort().join("|");
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      const [first, second] = [left, right].sort((a, b) =>
        (a.badgeId + ":" + a.equationId).localeCompare(b.badgeId + ":" + b.equationId));
      proposals.push(...combine(first, second));
    }
  }
  for (const proposal of proposals) {
    const [left, right] = proposal.sourceEquations;
    proposal.registeredDirectEdgeIds = args.graph.edges.filter((edge) =>
      (edge.from === left.badgeId && edge.to === right.badgeId) ||
      (edge.from === right.badgeId && edge.to === left.badgeId)).map((edge) => edge.id);
  }
  return proposals.sort((a, b) => b.eliminatedCanonicalQuantityIds.length - a.eliminatedCanonicalQuantityIds.length ||
    a.remainingFactors.length - b.remainingFactors.length ||
    a.sourceEquations.map((item) => item.badgeId).join("|").localeCompare(b.sourceEquations.map((item) => item.badgeId).join("|")))
    .slice(0, Math.max(0, Math.min(args.limit ?? 8, 24)));
}

/** One direct output-to-input substitution. No recursive reuse of unreviewed proposals. */
export function proposeTheoryMonomialSubstitutions(args: {
  graph: TheoryBadgeGraphV1; selectedBadgeIds: string[]; limit?: number;
}): TheoryMonomialSubstitutionV1[] {
  const selected = new Set(args.selectedBadgeIds);
  const all = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseRelation(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const byInput = new Map<string, ParsedRelation[]>();
  for (const downstream of all) {
    for (const [id, power] of downstream.factors) {
      if (power === 0) continue;
      const bucket = byInput.get(id) ?? [];
      bucket.push(downstream);
      byInput.set(id, bucket);
    }
  }
  const proposals: TheoryMonomialSubstitutionV1[] = [];
  for (const upstream of all.filter((relation) => selected.has(relation.badgeId) ||
    (byInput.get(relation.output.canonicalQuantityId) ?? []).some((next) => selected.has(next.badgeId)))) {
    const substitutedId = upstream.output.canonicalQuantityId;
    if (upstream.factors.has(substitutedId)) continue;
    for (const downstream of byInput.get(substitutedId) ?? []) {
      if (downstream === upstream || upstream.output.canonicalQuantityId === downstream.output.canonicalQuantityId ||
        upstream.context.parentModelId !== downstream.context.parentModelId ||
        upstream.context.stateId !== downstream.context.stateId ||
        upstream.context.validityDomainId !== downstream.context.validityDomainId ||
        !sameBinding(upstream.output, downstream.bindings.get(substitutedId)!)) continue;
      const exponent = downstream.factors.get(substitutedId)!;
      const bindings = new Map(upstream.bindings);
      let identityConflict = false;
      for (const [id, binding] of downstream.bindings) {
        const prior = bindings.get(id);
        if (prior && !sameBinding(prior, binding)) { identityConflict = true; break; }
        bindings.set(id, binding);
      }
      if (identityConflict) continue;
      const powers = new Map(downstream.factors);
      powers.delete(substitutedId);
      for (const [id, power] of upstream.factors) addPower(powers, id, power * exponent);
      if ((powers.get(downstream.output.canonicalQuantityId) ?? 0) !== 0) continue;
      const remainingFactors = [...powers].filter(([, power]) => power !== 0)
        .map(([canonicalQuantityId, power]) => ({ canonicalQuantityId, power }))
        .sort((left, right) => left.canonicalQuantityId.localeCompare(right.canonicalQuantityId));
      const coefficient = downstream.coefficient * upstream.coefficient ** exponent;
      if (!Number.isFinite(coefficient) || coefficient === 0) continue;
      const dimensions = new Map<string, number>();
      let badDimension = false;
      for (const factor of remainingFactors) {
        const dimension = parseDimension(bindings.get(factor.canonicalQuantityId)?.dimensionSignature ?? "");
        if (!dimension) { badDimension = true; break; }
        for (const [base, power] of dimension) addPower(dimensions, base, power * factor.power);
      }
      if (badDimension || dimensionSignature(dimensions) !==
        dimensionSignature(parseDimension(downstream.output.dimensionSignature)!)) continue;
      const approximationErrorExpressions = [...new Set([
        upstream.context.approximationErrorExpression, downstream.context.approximationErrorExpression,
      ].filter((item): item is string => Boolean(item)))];
      proposals.push({
        status: "formal_model_identity_candidate_not_empirical_evidence",
        operatorVersion: THEORY_MONOMIAL_SUBSTITUTION_VERSION,
        sourceEquations: [{ badgeId: upstream.badgeId, equationId: upstream.equationId },
          { badgeId: downstream.badgeId, equationId: downstream.equationId }],
        sourceExpressions: [upstream.expression, downstream.expression],
        registeredDependencyEdgeIds: args.graph.edges.filter((edge) =>
          edge.from === upstream.badgeId && edge.to === downstream.badgeId).map((edge) => edge.id),
        parentModelId: upstream.context.parentModelId, stateId: upstream.context.stateId,
        validityDomainId: upstream.context.validityDomainId,
        substitutedCanonicalQuantityId: substitutedId,
        outputCanonicalQuantityId: downstream.output.canonicalQuantityId,
        coefficient, remainingFactors,
        derivedExpression: `${downstream.output.canonicalQuantityId} = ${[
          String(coefficient), ...remainingFactors.map((factor) =>
            `${factor.canonicalQuantityId}^${factor.power}`),
        ].join(" * ")}`,
        resultDimensionSignature: dimensionSignature(dimensions),
        assumptions: [...new Set([...upstream.assumptions, ...downstream.assumptions])],
        sourceRefs: [...new Set([...upstream.sourceRefs, ...downstream.sourceRefs])],
        approximationErrorExpressions,
        requiredChecks: [
          "same_prepared_state_and_parameter_values", "validity_domain_and_boundary_overlap",
          ...(approximationErrorExpressions.length ? ["propagate_approximation_errors"] : []),
          "independent_downstream_observation_not_recomputed_from_upstream_inputs",
          "If the downstream value is calculated from the same inputs used in this substitution, comparing them is algebraic replay, not an independent empirical test.",
          "source_and_experimental_review_before_graph_registration",
        ],
      });
    }
  }
  return proposals.sort((left, right) =>
    left.sourceEquations.map((item) => `${item.badgeId}:${item.equationId}`).join("|").localeCompare(
      right.sourceEquations.map((item) => `${item.badgeId}:${item.equationId}`).join("|")))
    .slice(0, Math.max(0, Math.min(args.limit ?? 8, 24)));
}

type ParsedRadical = Omit<ParsedRelation, "coefficient" | "factors" | "observable"> & {
  radicand: Monomial;
};

function parseSquareRootRelation(badge: TheoryBadgeGraphV1["badges"][number],
  equation: TheoryBadgeEquationV1): ParsedRadical | null {
  const context = equation.generativeContext;
  if (!context || context.operatorRef !== THEORY_RADICAL_SUBSTITUTION_VERSION ||
    equation.operatorKind !== "scalar_expression" || !equation.computableExpression ||
    equation.outputSymbols.length !== 1) return null;
  const parts = equation.computableExpression.split("=");
  if (parts.length !== 2 || parts[0].trim() !== equation.outputSymbols[0]) return null;
  const radical = /^sqrt\((.*)\)$/.exec(parts[1].replace(/\s+/g, ""));
  const parsed = radical && parseMonomial(radical[1]);
  if (!parsed || parsed.coefficient <= 0) return null;
  const used = [...parsed.powers].filter(([, power]) => power !== 0).map(([symbol]) => symbol).sort();
  if (JSON.stringify(used) !== JSON.stringify([...equation.inputSymbols].sort())) return null;
  const bySymbol = new Map(context.canonicalBindings.map((binding) => [binding.symbol, binding]));
  const output = bySymbol.get(equation.outputSymbols[0]);
  const outputDimension = output && parseDimension(output.dimensionSignature);
  if (!output || !outputDimension || !output.unit) return null;
  const factors = new Map<string, number>();
  const dimensions = new Map<string, number>();
  for (const [symbol, power] of parsed.powers) {
    if (power === 0) continue;
    const binding = bySymbol.get(symbol);
    const dimension = binding && parseDimension(binding.dimensionSignature);
    if (!binding || !binding.unit || !dimension) return null;
    addPower(factors, binding.canonicalQuantityId, power);
    for (const [base, exponent] of dimension) addPower(dimensions, base, power * exponent);
  }
  const squaredOutputDimension = new Map<string, number>();
  for (const [base, exponent] of outputDimension) addPower(squaredOutputDimension, base, 2 * exponent);
  if (dimensionSignature(dimensions) !== dimensionSignature(squaredOutputDimension)) return null;
  return {
    badgeId: badge.id, equationId: equation.id, output,
    radicand: { coefficient: parsed.coefficient, powers: factors },
    bindings: new Map(context.canonicalBindings.map((binding) => [binding.canonicalQuantityId, binding])),
    context, assumptions: badge.assumptions, expression: equation.computableExpression,
    sourceRefs: badge.sourceRefs.map((source) => source.path ?? source.id ?? "").filter(Boolean),
  };
}

const formatCanonicalMonomial = (coefficient: number, powers: Powers): string =>
  [String(coefficient), ...[...powers].filter(([, power]) => power !== 0)
    .sort(([a], [b]) => a.localeCompare(b)).map(([id, power]) => `${id}^${power}`)].join(" * ");

/** Composes sqrt(product/quotient) with an exact squared use of its output. */
export function proposeTheoryRadicalSubstitutions(args: {
  graph: TheoryBadgeGraphV1; selectedBadgeIds: string[]; limit?: number;
}): TheoryRadicalSubstitutionV1[] {
  const selected = new Set(args.selectedBadgeIds);
  const upstreamRows = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseSquareRootRelation(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const downstreamRows = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseRelation(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const proposals: TheoryRadicalSubstitutionV1[] = [];
  for (const upstream of upstreamRows) {
    for (const downstream of downstreamRows) {
      const squaredId = upstream.output.canonicalQuantityId;
      if (!selected.has(upstream.badgeId) && !selected.has(downstream.badgeId)) continue;
      if (upstream.badgeId === downstream.badgeId && upstream.equationId === downstream.equationId) continue;
      if (downstream.factors.get(squaredId) !== 2 || upstream.radicand.powers.has(squaredId) ||
        upstream.context.parentModelId !== downstream.context.parentModelId ||
        upstream.context.stateId !== downstream.context.stateId ||
        upstream.context.validityDomainId !== downstream.context.validityDomainId ||
        downstream.output.canonicalQuantityId === squaredId ||
        !sameBinding(upstream.output, downstream.bindings.get(squaredId)!)) continue;
      const bindings = new Map(upstream.bindings);
      const upstreamBySymbol = new Map(upstream.context.canonicalBindings.map((binding) => [binding.symbol, binding]));
      let conflict = false;
      for (const binding of downstream.context.canonicalBindings) {
        const prior = upstreamBySymbol.get(binding.symbol);
        if (prior && !sameBinding(prior, binding)) { conflict = true; break; }
      }
      if (conflict) continue;
      for (const [id, binding] of downstream.bindings) {
        const prior = bindings.get(id);
        if (prior && !sameBinding(prior, binding)) { conflict = true; break; }
        bindings.set(id, binding);
      }
      if (conflict) continue;
      const powers = new Map(downstream.factors);
      powers.delete(squaredId);
      for (const [id, power] of upstream.radicand.powers) addPower(powers, id, power);
      if ((powers.get(downstream.output.canonicalQuantityId) ?? 0) !== 0) continue;
      const coefficient = downstream.coefficient * upstream.radicand.coefficient;
      if (!Number.isFinite(coefficient) || coefficient === 0) continue;
      const dimensions = new Map<string, number>();
      let badDimension = false;
      for (const [id, power] of powers) {
        if (power === 0) continue;
        const dimension = parseDimension(bindings.get(id)?.dimensionSignature ?? "");
        if (!dimension) { badDimension = true; break; }
        for (const [base, exponent] of dimension) addPower(dimensions, base, power * exponent);
      }
      if (badDimension || dimensionSignature(dimensions) !==
        dimensionSignature(parseDimension(downstream.output.dimensionSignature)!)) continue;
      const remainingFactors = [...powers].filter(([, power]) => power !== 0)
        .map(([canonicalQuantityId, power]) => ({ canonicalQuantityId, power }))
        .sort((a, b) => a.canonicalQuantityId.localeCompare(b.canonicalQuantityId));
      const derivedExpression = `${downstream.output.canonicalQuantityId} = ` +
        formatCanonicalMonomial(coefficient, powers);
      const approximationErrorExpressions = [...new Set([
        upstream.context.approximationErrorExpression, downstream.context.approximationErrorExpression,
      ].filter((item): item is string => Boolean(item)))];
      proposals.push({
        status: "formal_model_identity_candidate_not_empirical_evidence",
        operatorVersion: THEORY_RADICAL_SUBSTITUTION_VERSION,
        sourceEquations: [{ badgeId: upstream.badgeId, equationId: upstream.equationId },
          { badgeId: downstream.badgeId, equationId: downstream.equationId }],
        sourceExpressions: [upstream.expression, downstream.expression],
        registeredDependencyEdgeIds: args.graph.edges.filter((edge) =>
          edge.from === upstream.badgeId && edge.to === downstream.badgeId).map((edge) => edge.id),
        parentModelId: upstream.context.parentModelId, stateId: upstream.context.stateId,
        validityDomainId: upstream.context.validityDomainId,
        squaredCanonicalQuantityId: squaredId,
        outputCanonicalQuantityId: downstream.output.canonicalQuantityId,
        coefficient, remainingFactors, derivedExpression,
        resultDimensionSignature: dimensionSignature(dimensions),
        derivationSteps: [
          { operation: "square_both_sides", expression: `${squaredId}^2 = ` +
            formatCanonicalMonomial(upstream.radicand.coefficient, upstream.radicand.powers) },
          { operation: "substitute", expression: `${downstream.output.canonicalQuantityId} = ` +
            `${downstream.coefficient} * (${formatCanonicalMonomial(upstream.radicand.coefficient, upstream.radicand.powers)}) * ` +
            formatCanonicalMonomial(1, new Map([...downstream.factors].filter(([id]) => id !== squaredId))) },
          { operation: "collect_powers", expression: derivedExpression },
        ],
        assumptions: [...new Set([...upstream.assumptions, ...downstream.assumptions])],
        sourceRefs: [...new Set([...upstream.sourceRefs, ...downstream.sourceRefs])],
        approximationErrorExpressions,
        requiredChecks: [
          "same_prepared_state_and_parameter_values", "validity_domain_and_boundary_overlap",
          "principal_real_square_root_requires_nonnegative_radicand",
          "shared_quantity_units_and_coordinate_frame", "propagate_approximation_errors",
          "independent_empirical_test_with_nonshared_input_data_not_algebraic_replay",
          "source_and_experimental_review_before_claim_promotion_or_new_graph_registration",
        ],
      });
    }
  }
  return proposals.sort((a, b) => a.sourceEquations.map((item) =>
    `${item.badgeId}:${item.equationId}`).join("|").localeCompare(b.sourceEquations.map((item) =>
    `${item.badgeId}:${item.equationId}`).join("|")))
    .slice(0, Math.max(0, Math.min(args.limit ?? 8, 24)));
}


/** One constant-hazard probability consumes a positive model timescale. */
export type TheoryExponentialHazardV1 = {
  status: "formal_model_identity_candidate_not_empirical_evidence";
  operatorVersion: typeof THEORY_EXPONENTIAL_HAZARD_VERSION;
  sourceEquations: Array<{ badgeId: string; equationId: string }>;
  sourceExpressions: string[]; registeredDependencyEdgeIds: string[];
  parentModelId: string; stateId: string; validityDomainId: string;
  timescaleCanonicalQuantityId: string; durationCanonicalQuantityId: string;
  outputCanonicalQuantityId: string; derivedExpression: string; resultDimensionSignature: "1";
  derivationSteps: Array<{ operation: "substitute_timescale" | "collect_exponent"; expression: string }>;
  assumptions: string[]; sourceRefs: string[];
  approximationErrorExpressions: string[]; requiredChecks: string[];
};

type ParsedHazard = {
  badgeId: string; equationId: string; output: Binding; duration: Binding; timescale: Binding;
  bindings: Map<string, Binding>;
  context: NonNullable<TheoryBadgeEquationV1["generativeContext"]>;
  assumptions: string[]; sourceRefs: string[]; expression: string;
};

function parseExponentialHazard(badge: TheoryBadgeGraphV1["badges"][number],
  equation: TheoryBadgeEquationV1): ParsedHazard | null {
  const context = equation.generativeContext;
  if (!context || context.operatorRef !== THEORY_EXPONENTIAL_HAZARD_VERSION ||
    equation.operatorKind !== "scalar_expression" || !equation.computableExpression ||
    equation.outputSymbols.length !== 1 || equation.inputSymbols.length !== 2) return null;
  const compact = equation.computableExpression.replace(/\s+/g, "");
  const match = /^([A-Za-z_][A-Za-z_0-9]*)=1-exp\(-([A-Za-z_][A-Za-z_0-9]*)\/([A-Za-z_][A-Za-z_0-9]*)\)$/.exec(compact);
  if (!match || match[1] !== equation.outputSymbols[0] ||
    JSON.stringify([match[2], match[3]].sort()) !== JSON.stringify([...equation.inputSymbols].sort())) return null;
  const bySymbol = new Map(context.canonicalBindings.map((binding) => [binding.symbol, binding]));
  const output = bySymbol.get(match[1]);
  const duration = bySymbol.get(match[2]);
  const timescale = bySymbol.get(match[3]);
  const outputDimension = output && parseDimension(output.dimensionSignature);
  const durationDimension = duration && parseDimension(duration.dimensionSignature);
  const timescaleDimension = timescale && parseDimension(timescale.dimensionSignature);
  if (!output || !duration || !timescale || !outputDimension || !durationDimension || !timescaleDimension ||
    output.canonicalQuantityId === duration.canonicalQuantityId ||
    output.canonicalQuantityId === timescale.canonicalQuantityId ||
    duration.canonicalQuantityId === timescale.canonicalQuantityId ||
    dimensionSignature(outputDimension) !== "1" || (output.unit !== null && output.unit !== "1") ||
    dimensionSignature(durationDimension) !== "T" || dimensionSignature(timescaleDimension) !== "T" ||
    !duration.unit || !timescale.unit || duration.unit !== timescale.unit ||
    duration.coordinateFrame !== timescale.coordinateFrame) return null;
  return { badgeId: badge.id, equationId: equation.id, output, duration, timescale,
    bindings: new Map(context.canonicalBindings.map((binding) => [binding.canonicalQuantityId, binding])),
    context, assumptions: badge.assumptions, expression: equation.computableExpression,
    sourceRefs: badge.sourceRefs.map((source) => source.path ?? source.id ?? "").filter(Boolean) };
}

/** Valid only for an explicitly assumed constant hazard, not a collapse observation. */
export function proposeTheoryExponentialHazards(args: {
  graph: TheoryBadgeGraphV1; selectedBadgeIds: string[]; limit?: number;
}): TheoryExponentialHazardV1[] {
  const selected = new Set(args.selectedBadgeIds);
  const upstreamRows = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseRelation(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const downstreamRows = args.graph.badges.flatMap((badge) => badge.equations.flatMap((equation) => {
    const parsed = parseExponentialHazard(badge, equation);
    return parsed ? [parsed] : [];
  }));
  const proposals: TheoryExponentialHazardV1[] = [];
  for (const upstream of upstreamRows) for (const downstream of downstreamRows) {
    if (!selected.has(upstream.badgeId) && !selected.has(downstream.badgeId)) continue;
    if (upstream.badgeId === downstream.badgeId && upstream.equationId === downstream.equationId) continue;
    if (upstream.output.canonicalQuantityId !== downstream.timescale.canonicalQuantityId ||
      upstream.factors.has(upstream.output.canonicalQuantityId) || upstream.coefficient <= 0 ||
      !sameSiUnitAlgebra(upstream) ||
      upstream.context.parentModelId !== downstream.context.parentModelId ||
      upstream.context.stateId !== downstream.context.stateId ||
      upstream.context.validityDomainId !== downstream.context.validityDomainId ||
      !sameBinding(upstream.output, downstream.timescale)) continue;
    const bindings = new Map(upstream.bindings);
    const upstreamBySymbol = new Map(upstream.context.canonicalBindings.map((binding) => [binding.symbol, binding]));
    let conflict = false;
    for (const binding of downstream.context.canonicalBindings) {
      const prior = upstreamBySymbol.get(binding.symbol);
      if (prior && !sameBinding(prior, binding)) { conflict = true; break; }
    }
    if (conflict) continue;
    for (const [id, binding] of downstream.bindings) {
      const prior = bindings.get(id);
      if (prior && !sameBinding(prior, binding)) { conflict = true; break; }
      bindings.set(id, binding);
    }
    if (conflict || upstream.factors.has(downstream.output.canonicalQuantityId)) continue;
    const exponent = multiply({ coefficient: 1,
      powers: new Map([[downstream.duration.canonicalQuantityId, 1]]) },
      { coefficient: upstream.coefficient, powers: upstream.factors }, -1);
    if (!Number.isFinite(exponent.coefficient) || exponent.coefficient <= 0) continue;
    const dimensions = new Map<string, number>();
    let badDimension = false;
    for (const [id, power] of exponent.powers) {
      if (power === 0) continue;
      const dimension = parseDimension(bindings.get(id)?.dimensionSignature ?? "");
      if (!dimension) { badDimension = true; break; }
      for (const [base, value] of dimension) addPower(dimensions, base, power * value);
    }
    if (badDimension || dimensionSignature(dimensions) !== "1") continue;
    const quotient = formatCanonicalMonomial(exponent.coefficient, exponent.powers);
    const expression = `${downstream.output.canonicalQuantityId} = 1 - exp(-(${quotient}))`;
    const approximationErrorExpressions = [...new Set([
      upstream.context.approximationErrorExpression, downstream.context.approximationErrorExpression,
    ].filter((item): item is string => Boolean(item)))];
    proposals.push({
      status: "formal_model_identity_candidate_not_empirical_evidence",
      operatorVersion: THEORY_EXPONENTIAL_HAZARD_VERSION,
      sourceEquations: [{ badgeId: upstream.badgeId, equationId: upstream.equationId },
        { badgeId: downstream.badgeId, equationId: downstream.equationId }],
      sourceExpressions: [upstream.expression, downstream.expression],
      registeredDependencyEdgeIds: args.graph.edges.filter((edge) =>
        edge.from === upstream.badgeId && edge.to === downstream.badgeId).map((edge) => edge.id),
      parentModelId: upstream.context.parentModelId, stateId: upstream.context.stateId,
      validityDomainId: upstream.context.validityDomainId,
      timescaleCanonicalQuantityId: upstream.output.canonicalQuantityId,
      durationCanonicalQuantityId: downstream.duration.canonicalQuantityId,
      outputCanonicalQuantityId: downstream.output.canonicalQuantityId,
      derivedExpression: expression, resultDimensionSignature: "1",
      derivationSteps: [
        { operation: "substitute_timescale", expression: `${downstream.duration.canonicalQuantityId}/${upstream.output.canonicalQuantityId} = ` +
          `${downstream.duration.canonicalQuantityId}/(${formatCanonicalMonomial(upstream.coefficient, upstream.factors)})` },
        { operation: "collect_exponent", expression },
      ],
      assumptions: [...new Set([...upstream.assumptions, ...downstream.assumptions])],
      sourceRefs: [...new Set([...upstream.sourceRefs, ...downstream.sourceRefs])],
      approximationErrorExpressions,
      requiredChecks: ["same_prepared_state_and_parameter_values", "positive_timescale_and_nonnegative_duration",
        "constant_hazard_is_an_additional_model_assumption", "validity_domain_and_boundary_overlap",
        "propagate_approximation_errors", "independent_outcome_data_not_timescale_replay",
        "source_and_experimental_review_before_claim_promotion_or_new_graph_registration"],
    });
  }
  return proposals.sort((left, right) => left.sourceEquations.map((item) =>
    `${item.badgeId}:${item.equationId}`).join("|").localeCompare(right.sourceEquations.map((item) =>
    `${item.badgeId}:${item.equationId}`).join("|")))
    .slice(0, Math.max(0, Math.min(args.limit ?? 8, 24)));
}
