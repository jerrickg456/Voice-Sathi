// shared/catalog.ts – the full scheme catalogue (core + extra central + state) and the evaluator.
import type { Profile } from "./profile";
import { CORE_SCHEMES, type DocKey, type EntitlementReport, type Scheme, type SchemeResult, type Verdict } from "./schemes";
import { EXTRA_SCHEMES, CORE_CATEGORY } from "./schemes-extra";
import { MORE_SCHEMES } from "./schemes-more";

export const SCHEMES: Scheme[] = [
  ...CORE_SCHEMES.map((s) => ({ ...s, category: s.category ?? CORE_CATEGORY[s.id] })),
  ...EXTRA_SCHEMES,
  ...MORE_SCHEMES,
];
export const CENTRAL_COUNT = SCHEMES.filter((s) => !s.state).length;
export const STATE_COUNT = SCHEMES.filter((s) => s.state).length;

/** Grants paid once (not every year): shown as "one-time" and kept out of the yearly total. */
export const ONE_TIME = new Set(["pmay", "sbm-toilet", "vishwakarma", "pmmvy", "jsy", "up-kanya-sumangala", "pm-internship"]);

const byId = new Map(SCHEMES.map((s) => [s.id, s]));
export function getScheme(id: string): Scheme | undefined {
  return byId.get(id);
}

export function evaluate(p: Profile): EntitlementReport {
  const results: SchemeResult[] = [];
  for (const s of SCHEMES) {
    const r = s.check(p);
    if (r) results.push({ id: s.id, ...r });
  }
  const rank: Record<Verdict, number> = { eligible: 0, maybe: 1, no: 2 };
  const score = (r: SchemeResult) => (ONE_TIME.has(r.id) ? r.yearlyValue / 5 : r.yearlyValue) + (r.coverValue ?? 0) / 20;
  results.sort((a, b) => rank[a.verdict] - rank[b.verdict] || score(b) - score(a));

  const eligible = results.filter((r) => r.verdict === "eligible");
  const docCount = new Map<DocKey, number>();
  for (const r of results.filter((x) => x.verdict !== "no")) {
    for (const d of byId.get(r.id)!.docs) docCount.set(d, (docCount.get(d) ?? 0) + 1);
  }
  return {
    results,
    eligibleCount: eligible.length,
    maybeCount: results.filter((r) => r.verdict === "maybe").length,
    yearlyValue: Math.round(eligible.filter((r) => !ONE_TIME.has(r.id)).reduce((s, r) => s + r.yearlyValue, 0)),
    coverValue: eligible.reduce((s, r) => s + (r.coverValue ?? 0), 0),
    documents: Array.from(docCount.entries()).sort((a, b) => b[1] - a[1]).map(([d]) => d),
  };
}
