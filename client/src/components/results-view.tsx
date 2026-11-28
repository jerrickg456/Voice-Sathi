// client/src/components/results-view.tsx
// The entitlement report: headline value, one card per scheme, one combined document checklist.
// Used live after the interview and on the shareable /case/:ref page.

import { useState } from "react";
import { CheckCircle2, HelpCircle, XCircle, MapPin, Phone, ExternalLink, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { fmt, inr, type Lang } from "@shared/i18n";
import { DOCS, WHERE, type Category, type EntitlementReport, type SchemeResult } from "@shared/schemes";
import { CATEGORY_LABEL } from "@shared/schemes-extra";
import { getScheme, ONE_TIME } from "@shared/catalog";
import { COPY } from "@/lib/copy";

const verdictStyle = {
  eligible: { ring: "border-emerald-300 bg-emerald-50/60", chip: "bg-emerald-600 text-white", Icon: CheckCircle2 },
  maybe: { ring: "border-amber-300 bg-amber-50/60", chip: "bg-amber-500 text-white", Icon: HelpCircle },
  no: { ring: "border-slate-200 bg-slate-50", chip: "bg-slate-400 text-white", Icon: XCircle },
} as const;

export function SchemeCard({ r, lang, highlight }: { r: SchemeResult; lang: Lang; highlight?: boolean }) {
  const s = getScheme(r.id)!;
  const st = verdictStyle[r.verdict];
  const label = r.verdict === "eligible" ? COPY.eligible[lang] : r.verdict === "maybe" ? COPY.maybe[lang] : COPY.notEligible[lang];
  return (
    <div id={`scheme-${r.id}`} className={`rounded-2xl border-2 p-4 transition break-inside-avoid ${st.ring} ${highlight ? "ring-4 ring-indigo-300 scale-[1.01]" : ""}`}>
      <div className="flex items-start gap-3">
        <div className="text-3xl leading-none">{s.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-bold text-slate-900">{s.name[lang]}</h4>
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${st.chip}`}>
              <st.Icon className="w-3 h-3" /> {label}
            </span>
            {s.state && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">{COPY.stateScheme[lang]} · {s.state}</span>}
          </div>
          <p className="text-sm text-slate-700 mt-1">{s.benefit[lang]}</p>
          {(r.yearlyValue > 0 || r.coverValue) && r.verdict !== "no" && (
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              {r.yearlyValue > 0 && <span className="px-2 py-0.5 rounded-md bg-white border font-semibold text-emerald-700">≈ {inr(r.yearlyValue)} {ONE_TIME.has(r.id) ? `· ${COPY.oneTime[lang]}` : "/ yr"}</span>}
              {r.coverValue ? <span className="px-2 py-0.5 rounded-md bg-white border font-semibold text-indigo-700">🛡 {inr(r.coverValue)}</span> : null}
            </div>
          )}
          <p className="text-xs text-slate-500 mt-2"><b>{COPY.why[lang]}:</b> {r.reason[lang]}</p>
          {r.verdict !== "no" && (
            <div className="mt-2 grid gap-1 text-xs text-slate-600">
              <div className="flex items-start gap-1"><MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {s.where.map((w) => WHERE[w][lang]).join(" · ")}</div>
              <div className="flex items-start gap-1"><FileText className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {s.docs.map((d) => DOCS[d][lang]).join(", ")}</div>
              <div className="flex flex-wrap gap-3 mt-1 print:hidden">
                <a href={s.portal} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-700 hover:underline"><ExternalLink className="w-3.5 h-3.5" />{COPY.portal[lang]}</a>
                {s.helpline && <a href={`tel:${s.helpline.split(/[ /]/)[0]}`} className="inline-flex items-center gap-1 text-indigo-700 hover:underline"><Phone className="w-3.5 h-3.5" />{COPY.helpline[lang]} {s.helpline}</a>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResultsView({ report, lang, highlight }: { report: EntitlementReport; lang: Lang; highlight?: string | null }) {
  const [showNo, setShowNo] = useState(false);
  const eligible = report.results.filter((r) => r.verdict === "eligible");
  const maybe = report.results.filter((r) => r.verdict === "maybe");
  const no = report.results.filter((r) => r.verdict === "no");

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2 md:gap-3">
        <Stat big={String(report.eligibleCount)} small={COPY.schemesFound[lang]} tone="from-emerald-500 to-emerald-600" />
        <Stat big={inr(report.yearlyValue)} small={COPY.perYear[lang]} tone="from-orange-500 to-amber-500" />
        <Stat big={report.coverValue ? inr(report.coverValue) : "—"} small={COPY.cover[lang]} tone="from-indigo-500 to-violet-600" />
      </div>

      <GroupedSchemes results={[...eligible, ...maybe]} lang={lang} highlight={highlight} />

      {report.documents.length > 0 && (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 p-4 bg-white break-inside-avoid">
          <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><FileText className="w-4 h-4" /> {COPY.allDocs[lang]}</h4>
          <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-700">
            {report.documents.map((d) => <li key={d} className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-slate-400 rounded-sm inline-block" />{DOCS[d][lang]}</li>)}
          </ul>
        </div>
      )}

      {no.length > 0 && (
        <div className="print:hidden">
          <button onClick={() => setShowNo(!showNo)} className="text-sm text-slate-500 inline-flex items-center gap-1 hover:text-slate-700">
            {showNo ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />} {COPY.notEligible[lang]} ({no.length})
          </button>
          {showNo && <div className="grid md:grid-cols-2 gap-3 mt-2">{no.map((r) => <SchemeCard key={r.id} r={r} lang={lang} />)}</div>}
        </div>
      )}
      <p className="text-xs text-slate-400">{COPY.estimateNote[lang]}</p>
    </div>
  );
}

/** Scheme cards grouped by category, with filter chips (All / Health / Women / …). */
function GroupedSchemes({ results, lang, highlight }: { results: SchemeResult[]; lang: Lang; highlight?: string | null }) {
  const [filter, setFilter] = useState<Category | "all">("all");
  const groups = new Map<Category, SchemeResult[]>();
  for (const r of results) {
    const c = (getScheme(r.id)!.category ?? "money") as Category;
    groups.set(c, [...(groups.get(c) ?? []), r]);
  }
  // highlighted scheme must stay visible even when a filter is active
  const hlCat = highlight ? (getScheme(highlight)?.category as Category | undefined) : undefined;
  const active = hlCat && filter !== "all" && filter !== hlCat ? "all" : filter;
  const cats = Array.from(groups.keys());
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar print:hidden">
        <Chip on={active === "all"} onClick={() => setFilter("all")}>{COPY.all[lang]} · {results.length}</Chip>
        {cats.map((c) => <Chip key={c} on={active === c} onClick={() => setFilter(c)}>{CATEGORY_LABEL[c][lang]} · {groups.get(c)!.length}</Chip>)}
      </div>
      {cats.filter((c) => active === "all" || c === active).map((c) => (
        <div key={c}>
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{CATEGORY_LABEL[c][lang]}</h5>
          <div className="grid md:grid-cols-2 gap-3">
            {groups.get(c)!.map((r) => <SchemeCard key={r.id} r={r} lang={lang} highlight={highlight === r.id} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition ${on ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 hover:border-slate-400"}`}>
      {children}
    </button>
  );
}

function Stat({ big, small, tone }: { big: string; small: string; tone: string }) {
  return (
    <div className={`min-w-0 rounded-2xl p-2.5 md:p-4 text-white bg-gradient-to-br ${tone} shadow-md`}>
      <div className="text-base sm:text-xl md:text-3xl font-extrabold tracking-tight break-all">{big}</div>
      <div className="text-[11px] md:text-xs opacity-90 leading-tight mt-0.5">{small}</div>
    </div>
  );
}

/** WhatsApp-ready summary in the citizen's language. */
export function shareText(report: EntitlementReport, lang: Lang, name: string | undefined, ref: string, url: string): string {
  const lines = [
    `🗣️ VoiceSathi – ${COPY.caseTitle[lang]} (${ref})`,
    name ? `👤 ${name}` : "",
    "",
    `✅ ${report.eligibleCount} ${COPY.schemesFound[lang]} · ≈ ${inr(report.yearlyValue)} / yr`,
    ...report.results.filter((r) => r.verdict !== "no").map((r) => {
      const s = getScheme(r.id)!;
      return `${r.verdict === "eligible" ? "•" : "?"} ${s.icon} ${s.name[lang]}`;
    }),
    "",
    `📄 ${COPY.docs[lang]}: ${report.documents.map((d) => DOCS[d][lang]).join(", ")}`,
    "",
    `🔗 ${url}`,
  ];
  return lines.filter((x, i) => x !== "" || lines[i - 1] !== "").join("\n");
}

export function headline(report: EntitlementReport, lang: Lang, name?: string): string {
  return fmt(COPY.resultSay[lang], { name: name || "", n: report.eligibleCount, value: inr(report.yearlyValue) }).replace(/^,\s*/, "");
}
