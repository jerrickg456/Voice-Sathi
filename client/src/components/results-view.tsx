// client/src/components/results-view.tsx
// The entitlement report: headline value, one card per scheme, one combined document checklist.
// Used live after the interview and on the shareable /case/:ref page.

import { useState } from "react";
import { CheckCircle2, HelpCircle, XCircle, MapPin, Phone, FileText, ChevronDown, ChevronUp, Info, Users } from "lucide-react";
import { fmt, inr, type Lang } from "@shared/i18n";
import { DOCS, WHERE, type Category, type EntitlementReport, type SchemeResult } from "@shared/schemes";
import { CATEGORY_LABEL } from "@shared/schemes-extra";
import { getScheme, ONE_TIME } from "@shared/catalog";
import { COPY } from "@/lib/copy";

// Classic VoiceSathi card colours (one coloured dot per category) and the original scheme photos.
const DOT: Record<string, string> = {
  farm: "bg-green-500", health: "bg-red-500", food: "bg-orange-500", housing: "bg-amber-500", pension: "bg-purple-500",
  insurance: "bg-indigo-500", women: "bg-pink-500", education: "bg-blue-500", work: "bg-teal-500", loan: "bg-cyan-600", money: "bg-emerald-500",
};
const PHOTO: Record<string, string> = {
  "pm-kisan": "/images/kisan.jpg", ayushman: "/images/Ayushman-Bharat-Yojana-PMJAY.jpg", nfsa: "/images/ration.jpg",
  pmay: "/images/awas-yojana.jpg", ujjwala: "/images/pradan-Mantri-ujwala-Yojana.jpg", "jan-dhan": "/images/jan-dhan.jpg",
  mgnrega: "/images/MGNREGA.jpg", mudra: "/images/Pradhan-Mantri-Mudra-Yojana.jpg", pmkvy: "/images/pmkvy.jpg",
  "sbm-toilet": "/images/swach-bharat.jpg", aay: "/images/ration-card.jpg", onorc: "/images/ration-card.jpg",
};

export function SchemeCard({ r, lang, highlight }: { r: SchemeResult; lang: Lang; highlight?: boolean }) {
  const s = getScheme(r.id)!;
  const badge = r.verdict === "eligible"
    ? { text: COPY.eligible[lang], cls: "bg-yellow-100 text-yellow-800 border-yellow-200", Icon: CheckCircle2 }
    : r.verdict === "maybe"
      ? { text: COPY.maybe[lang], cls: "bg-blue-100 text-blue-800 border-blue-200", Icon: HelpCircle }
      : { text: COPY.notEligible[lang], cls: "bg-gray-100 text-gray-600 border-gray-200", Icon: XCircle };
  const photo = PHOTO[r.id];
  return (
    <div id={`scheme-${r.id}`} className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col transition break-inside-avoid hover:shadow-md ${highlight ? "ring-4 ring-blue-300 scale-[1.01]" : ""} ${r.verdict === "no" ? "opacity-70" : ""}`}>
      {photo && <img src={photo} alt="" loading="lazy" className="h-32 w-full object-cover print:hidden" onError={(e) => (e.currentTarget.style.display = "none")} />}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className={`w-4 h-4 rounded ${DOT[s.category ?? "money"] ?? "bg-gray-400"}`} />
          <div className="flex flex-wrap justify-end gap-1">
            {s.state && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200">{COPY.stateScheme[lang]} · {s.state}</span>}
            <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}><badge.Icon className="w-3 h-3" />{badge.text}</span>
          </div>
        </div>
        <h4 className="font-semibold text-gray-900 mt-2 flex items-center gap-1.5"><span>{s.icon}</span>{s.name[lang]}</h4>
        <p className="text-sm text-gray-600 mt-1">{s.benefit[lang]}</p>
        {(r.yearlyValue > 0 || r.coverValue) && r.verdict !== "no" && (
          <div className="flex flex-wrap gap-2 mt-2 text-xs">
            {r.yearlyValue > 0 && <span className="px-2 py-0.5 rounded-md bg-green-50 border border-green-200 font-semibold text-green-700">≈ {inr(r.yearlyValue)} {ONE_TIME.has(r.id) ? `· ${COPY.oneTime[lang]}` : "/ yr"}</span>}
            {r.coverValue ? <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 font-semibold text-blue-700">🛡 {inr(r.coverValue)}</span> : null}
          </div>
        )}
        <div className="mt-3 space-y-1.5 text-xs text-gray-600">
          <div className="flex items-start gap-1.5"><Users className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" /><span><b className="text-gray-700">{COPY.why[lang]}:</b> {r.reason[lang]}</span></div>
          {r.verdict !== "no" && <>
            <div className="flex items-start gap-1.5"><MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />{s.where.map((w) => WHERE[w][lang]).join(" · ")}</div>
            {s.docs.length > 0 && <div className="flex items-start gap-1.5"><FileText className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gray-400" />{s.docs.map((d) => DOCS[d][lang]).join(", ")}</div>}
          </>}
        </div>
        {r.verdict !== "no" && (
          <div className="flex gap-2 mt-4 pt-1 mt-auto print:hidden">
            <a href={s.portal} target="_blank" rel="noreferrer" className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg py-2"><Info className="w-4 h-4" />{COPY.viewDetails[lang]}</a>
            {s.helpline && <a href={`tel:${s.helpline.split(/[ /]/)[0]}`} title={`${COPY.helpline[lang]} ${s.helpline}`} className="inline-flex items-center justify-center gap-1 px-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs"><Phone className="w-4 h-4" />{s.helpline.split(/[ /]/)[0]}</a>}
          </div>
        )}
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
        <Stat big={String(report.eligibleCount)} small={COPY.schemesFound[lang]} tone="from-green-500 to-green-600" />
        <Stat big={inr(report.yearlyValue)} small={COPY.perYear[lang]} tone="from-orange-500 to-orange-600" />
        <Stat big={report.coverValue ? inr(report.coverValue) : "—"} small={COPY.cover[lang]} tone="from-blue-600 to-blue-700" />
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
          {showNo && <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">{no.map((r) => <SchemeCard key={r.id} r={r} lang={lang} />)}</div>}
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
  // biggest groups first, then a fixed priority so the order feels stable
  const PRIORITY = ["women", "farm", "health", "food", "housing", "pension", "insurance", "education", "work", "loan", "money"];
  const cats = Array.from(groups.keys()).sort((x, y) => groups.get(y)!.length - groups.get(x)!.length || PRIORITY.indexOf(x) - PRIORITY.indexOf(y));
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar print:hidden">
        <Chip on={active === "all"} onClick={() => setFilter("all")}>{COPY.all[lang]} · {results.length}</Chip>
        {cats.map((c) => <Chip key={c} on={active === c} onClick={() => setFilter(c)}>{CATEGORY_LABEL[c][lang]} · {groups.get(c)!.length}</Chip>)}
      </div>
      {cats.filter((c) => active === "all" || c === active).map((c) => (
        <div key={c}>
          <h5 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">{CATEGORY_LABEL[c][lang]}</h5>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.get(c)!.map((r) => <SchemeCard key={r.id} r={r} lang={lang} highlight={highlight === r.id} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-semibold border transition ${on ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}>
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
