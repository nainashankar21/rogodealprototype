export type Seat = "ib" | "pe" | "hf";

export const SEATS: { id: Seat; title: string; focus: string; project: string; playbook: PlaybookId; banner: string }[] = [
  { id: "ib", title: "Investment Banking Analyst", focus: "Public Comps · Precedent Transactions · CIM Drafting", project: "Project Titan — Sell-Side M&A", playbook: "comps", banner: "Sell-side mandate for a $9.4B enterprise SaaS target · TMT Coverage · Bid deadline Jan 16, 2027" },
  { id: "pe", title: "Private Equity Associate", focus: "LBO Diligence · Credit Agreement Audits · QoE Checks", project: "Project Harbor — LBO Diligence", playbook: "vdr", banner: "Take-private LBO · 6.25x Total Leverage · IC memo due Dec 18, 2026" },
  { id: "hf", title: "Hedge Fund Analyst", focus: "Earnings Revisions · 10-K Risk Diffs · Margin Drivers", project: "Q3 Software Coverage — Long/Short", playbook: "comps", banner: "Long/Short book · 22 covered names · Q3 FY26 print season" },
];

export type PlaybookId = "comps" | "vdr" | "capex";
export const PLAYBOOKS: { id: PlaybookId; label: string; credits: number; trace: string[] }[] = [
  { id: "comps", label: "Preview 6-Company Enterprise SaaS Trading Comps (Illustrative Data)", credits: 25, trace: ["Loading synthetic comps inputs...", "Calculating illustrative multiples and margins...", "Displaying provenance warnings for demo values..."] },
  { id: "vdr", label: "Preview Mock Change-of-Control & Debt Basket Review (Illustrative Data)", credits: 40, trace: ["Loading fictional agreement summaries...", "Displaying unverified mock clause and covenant fields...", "Flagging need for full-document legal review..."] },
  { id: "capex", label: "Compare Illustrative FY24 vs. FY25 CapEx Inputs (Synthetic Demo Data · No Source Filing)", credits: 8, trace: ["Loading synthetic FY24 and FY25 inputs...", "Displaying synthetic CapEx assumptions with no source filing or AI attribution...", "Displaying source-unavailable warnings..."] },
];

export interface Citation { source: string; excerpt: string; highlight: string; formula: string; classification?: string; period?: string }

export const COMPS_VALUATION_DATE = "November 30, 2026";
export const COMPS_NTM_PERIOD = "December 1, 2026 – November 30, 2027";
export const COMPS_LTM_PERIOD = "LTM ended November 30, 2026; growth compared with prior LTM";
export const COMPS_DATA_BASIS = "Synthetic illustrative inputs only — no market-data, consensus, or SEC source is connected";

export interface Comp { name: string; ticker: string; ev: number; rev: number; margin: number; growth: number; filing: string; mcap: number; debt: number; cash: number; fcfMargin: number }
export const COMPS: Comp[] = [
  { name: "ServiceNow", ticker: "NOW", ev: 198.4, rev: 13.9, margin: 31.5, growth: 20.4, filing: "Illustrative period — source filing not attached", mcap: 202.1, debt: 2.3, cash: 6.0, fcfMargin: 32.0 },
  { name: "Snowflake", ticker: "SNOW", ev: 72.6, rev: 5.2, margin: 12.8, growth: 25.1, filing: "Illustrative period — source filing not attached", mcap: 74.1, debt: 2.6, cash: 4.1, fcfMargin: 24.6 },
  { name: "Datadog", ticker: "DDOG", ev: 49.8, rev: 3.9, margin: 26.4, growth: 24.2, filing: "Illustrative period — source filing not attached", mcap: 52.4, debt: 1.0, cash: 3.6, fcfMargin: 28.3 },
  { name: "CrowdStrike", ticker: "CRWD", ev: 84.2, rev: 5.6, margin: 29.1, growth: 22.7, filing: "Illustrative period — source filing not attached", mcap: 86.9, debt: 0.8, cash: 3.5, fcfMargin: 31.2 },
  { name: "Cloudflare", ticker: "NET", ev: 63.5, rev: 2.6, margin: 21.3, growth: 27.0, filing: "Illustrative period — source filing not attached", mcap: 63.9, debt: 1.9, cash: 2.3, fcfMargin: 16.8 },
  { name: "HubSpot", ticker: "HUBS", ev: 33.1, rev: 3.4, margin: 22.6, growth: 18.3, filing: "Illustrative period — source filing not attached", mcap: 34.8, debt: 0.5, cash: 2.2, fcfMargin: 20.1 },
];

export const COMP_COLS = ["ev", "rev", "mult", "margin", "growth", "r40"] as const;
export type CompCol = (typeof COMP_COLS)[number];
export const COMP_LABELS: Record<CompCol, string> = { ev: "EV ($B)", rev: "NTM Rev ($B)", mult: "EV / NTM Rev", margin: "NTM EBITDA Margin", growth: "LTM Rev Growth", r40: "Rule of 40 (%)" };

export function compValue(c: Comp, col: CompCol): number {
  switch (col) {
    case "ev": return c.ev;
    case "rev": return c.rev;
    case "mult": return c.ev / c.rev;
    case "margin": return c.margin;
    case "growth": return c.growth;
    case "r40": return c.growth + c.fcfMargin;
  }
}
export function fmt(col: CompCol, v: number): string {
  if (col === "ev" || col === "rev") return `$${v.toFixed(1)}`;
  if (col === "mult") return `${v.toFixed(1)}x`;
  if (col === "r40") return `${v.toFixed(1)}%`;
  return `${v.toFixed(1)}%`;
}
export function mean(xs: number[]) { return xs.reduce((a, b) => a + b, 0) / xs.length; }
export function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}

export function compCitation(c: Comp, col: CompCol): Citation {
  const source = "Illustrative demo dataset — no source filing or market-data extract attached";
  const v = fmt(col, compValue(c, col));
  const common = "Synthetic demonstration value only; not a verbatim filing excerpt or verified market-data point. Do not use for valuation, investment, diligence, or client decisions.";
  const spot = `Valuation snapshot: ${COMPS_VALUATION_DATE}. Synthetic point-in-time inputs; not observed market prices.`;
  const forward = `Forward estimate period: ${COMPS_NTM_PERIOD}. Synthetic consensus-style estimate only; no consensus provider or estimate vintage is connected.`;
  const ltm = `Operating period: ${COMPS_LTM_PERIOD}. Synthetic operating inputs only; no reported-period statements are attached.`;
  switch (col) {
    case "ev":
      return { source, highlight: v, classification: "Synthetic spot valuation inputs", period: spot, excerpt: common + " Enterprise value is a derived point-in-time figure; market capitalization, debt, and cash are all synthetic.", formula: `EV bridge (${COMPS_VALUATION_DATE}): Market Capitalization ($${c.mcap.toFixed(1)}B) + Total Debt ($${c.debt.toFixed(1)}B) − Cash & Short-Term Investments ($${c.cash.toFixed(1)}B) = EV ($${c.ev.toFixed(1)}B)` };
    case "rev":
      return { source, highlight: v, classification: "Synthetic forward estimate · consensus-style, not actual consensus", period: forward, excerpt: common, formula: `Illustrative NTM revenue estimate for ${COMPS_NTM_PERIOD} = $${c.rev.toFixed(1)}B (unverified)` };
    case "mult":
      return { source, highlight: v, classification: "Derived valuation multiple · spot EV / forward revenue", period: `EV snapshot: ${COMPS_VALUATION_DATE}; NTM revenue window: ${COMPS_NTM_PERIOD}`, excerpt: common + " The numerator is a synthetic spot EV; the denominator is a synthetic forward revenue estimate. Period and valuation-date alignment is illustrative, not sourced.", formula: `EV / NTM Revenue = EV ($${c.ev.toFixed(1)}B) as of ${COMPS_VALUATION_DATE} ÷ NTM revenue ($${c.rev.toFixed(1)}B) for ${COMPS_NTM_PERIOD} = ${v}` };
    case "margin":
      return { source, highlight: v, classification: "Synthetic forward estimate · consensus-style, not actual consensus", period: forward, excerpt: common + " No EBITDA bridge, consensus estimate, or estimate vintage is attached.", formula: `Illustrative NTM EBITDA margin estimate for ${COMPS_NTM_PERIOD} = ${v} (unverified)` };
    case "growth":
      return { source, highlight: v, classification: "Synthetic historical operating metric", period: ltm, excerpt: common + " No reported-period revenue figures are attached to substantiate this growth rate.", formula: `Illustrative LTM revenue growth for ${COMPS_LTM_PERIOD} = ${v} (unverified)` };
    case "r40":
      return { source, highlight: v, classification: "Derived operating metric · LTM growth + LTM FCF margin", period: ltm, excerpt: common + " Rule of 40 is defined here as LTM revenue growth plus LTM free-cash-flow margin. This is not an NTM metric.", formula: `Illustrative Rule of 40 = LTM revenue growth (${c.growth.toFixed(1)}%) + LTM FCF margin (${c.fcfMargin.toFixed(1)}%) = ${v}` };
  }
}

export type Risk = "High" | "Standard" | "Clear";
export interface VdrRow { doc: string; file: string; coc: string; port: string; basket: string; risk: Risk; section: string; clause: string }
export const VDR: VdrRow[] = [
  { doc: "2024 First Lien Term Loan", file: "Illustrative mock agreement A — no source document attached", coc: "Illustrative CoC trigger summary — unverified", port: "Illustrative portability summary — unverified", basket: "Illustrative basket summary — unverified", risk: "High", section: "Illustrative section reference — unverified", clause: "Illustrative mock clause — no executed agreement or source text is included." },
  { doc: "2025 Revolving Credit Facility", file: "Illustrative mock agreement B — no source document attached", coc: "Illustrative CoC trigger summary — unverified", port: "Illustrative portability summary — unverified", basket: "Illustrative basket summary — unverified", risk: "High", section: "Illustrative section reference — unverified", clause: "Illustrative mock clause — no executed agreement or source text is included." },
  { doc: "Senior Notes due 2029", file: "Illustrative mock indenture — no source document attached", coc: "Illustrative CoC trigger summary — unverified", port: "Illustrative portability summary — unverified", basket: "Illustrative basket summary — unverified", risk: "Standard", section: "Illustrative section reference — unverified", clause: "Illustrative mock clause — no executed agreement or source text is included." },
  { doc: "Sponsor Management Agreement", file: "Illustrative mock management agreement — no source document attached", coc: "Illustrative termination summary — unverified", port: "Not assessed", basket: "Not applicable in this mock scenario", risk: "Standard", section: "Illustrative section reference — unverified", clause: "Illustrative mock clause — no executed agreement or source text is included." },
  { doc: "Cloud Infrastructure MSA", file: "Illustrative mock services agreement — no source document attached", coc: "Illustrative assignment summary — unverified", port: "Illustrative portability summary — unverified", basket: "Not applicable in this mock scenario", risk: "Clear", section: "Illustrative section reference — unverified", clause: "Illustrative mock clause — no executed agreement or source text is included." },
];
export const VDR_COLS = ["coc", "port", "basket", "risk"] as const;
export type VdrCol = (typeof VDR_COLS)[number];
export const VDR_LABELS: Record<VdrCol, string> = { coc: "Change-of-Control Trigger", port: "Portability / Carve-Out", basket: "Permitted Debt Basket", risk: "Risk Flag" };

export function vdrCitation(r: VdrRow, col: VdrCol): Citation {
  const source = "Illustrative mock VDR dataset — no executed agreement or source PDF attached";
  const warning = "Illustrative mock clause/data only. Not legal advice, not an extracted clause, and not a verified interpretation of an executed agreement. Counsel must review the complete agreement, definitions, amendments, side letters, baskets, builder-baskets, grower mechanics, ratio tests, pro forma effects, and relevant cross-references.";
  if (col === "basket") {
    return { source, highlight: r.basket, excerpt: warning + " Basket size and availability are unverified; no debt schedule, EBITDA calculation, or drawdown evidence is supplied.", formula: "No basket headroom calculated: source agreement, applicable test period, debt outstanding, and covenant calculation are not provided." };
  }
  return {
    source,
    highlight: col === "risk" ? r.risk : r[col],
    excerpt: warning + " The displayed summary is a fictional training example and must not be relied on as contract language.",
    formula: col === "risk" ? `Illustrative risk label only: ${r.risk}. No legal conclusion has been reached.` : `Illustrative summary field: ${r[col]}. Full-document legal review required.`,
  };
}

export interface CapexRow { co: string; fy24: number; fy25: number; note: string }
export const CAPEX: CapexRow[] = [
  { co: "ServiceNow (NOW)", fy24: 0.85, fy25: 1.21, note: "Illustrative assumption — no source filing or AI attribution attached" },
  { co: "Snowflake (SNOW)", fy24: 0.31, fy25: 0.58, note: "Illustrative assumption — no source filing or AI attribution attached" },
  { co: "Datadog (DDOG)", fy24: 0.12, fy25: 0.19, note: "Illustrative assumption — no source filing or AI attribution attached" },
  { co: "CrowdStrike (CRWD)", fy24: 0.26, fy25: 0.41, note: "Illustrative assumption — no source filing or AI attribution attached" },
];
