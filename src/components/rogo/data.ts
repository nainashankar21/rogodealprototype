export type Seat = "ib" | "pe" | "hf";

export const SEATS: { id: Seat; title: string; focus: string; project: string; playbook: PlaybookId; banner: string }[] = [
  { id: "ib", title: "Investment Banking Analyst", focus: "Public Comps · Precedent Transactions · CIM Drafting", project: "Project Titan — Sell-Side M&A", playbook: "comps", banner: "Sell-side mandate for a $9.4B enterprise SaaS target · TMT Coverage · Bid deadline Jan 16, 2027" },
  { id: "pe", title: "Private Equity Associate", focus: "LBO Diligence · Credit Agreement Audits · QoE Checks", project: "Project Harbor — LBO Diligence", playbook: "vdr", banner: "Take-private LBO · 6.25x Total Leverage · IC memo due Dec 18, 2026" },
  { id: "hf", title: "Hedge Fund Analyst", focus: "Earnings Revisions · 10-K Risk Diffs · Margin Drivers", project: "Q3 Software Coverage — Long/Short", playbook: "comps", banner: "Long/Short book · 22 covered names · Q3 FY26 print season" },
];

export type PlaybookId = "comps" | "vdr" | "capex";
export const PLAYBOOKS: { id: PlaybookId; label: string; credits: number; trace: string[] }[] = [
  { id: "comps", label: "Build 6-Company Enterprise SaaS Trading Comps Strip (Latest 10-Qs)", credits: 8, trace: ["Parsing 10-Q XBRL tables...", "Normalizing NTM EV/Revenue & Rule of 40...", "Verifying 24 cell-level citations..."] },
  { id: "vdr", label: "Audit Change-of-Control & Debt Baskets Across 14 VDR Credit Agreements", credits: 15, trace: ["OCR + clause segmentation on 14 VDR documents...", "Extracting §1.01 definitions & §7.03 debt baskets...", "Cross-referencing 20 clause citations..."] },
  { id: "capex", label: "Compare FY24 vs. FY25 AI R&D CapEx disclosures across peers", credits: 2, trace: ["Pulling FY24 & FY25 10-K cash flow statements...", "Isolating AI infrastructure & capitalized R&D...", "Verifying 12 citations..."] },
];

export interface Citation { source: string; excerpt: string; highlight: string; formula: string }

export interface Comp { name: string; ticker: string; ev: number; rev: number; margin: number; growth: number; filing: string; mcap: number; debt: number; cash: number; fcf: number }
export const COMPS: Comp[] = [
  { name: "ServiceNow", ticker: "NOW", ev: 198.4, rev: 13.9, margin: 31.5, growth: 20.4, filing: "Form 10-Q (Filed Oct 2026), Note 6 & MD&A p. 31", mcap: 202.1, debt: 2.3, cash: 6.0, fcf: 32.0 },
  { name: "Snowflake", ticker: "SNOW", ev: 72.6, rev: 5.2, margin: 12.8, growth: 25.1, filing: "Form 10-Q (Filed Sept 2026), Note 8 & MD&A p. 38", mcap: 74.1, debt: 2.6, cash: 4.1, fcf: 24.6 },
  { name: "Datadog", ticker: "DDOG", ev: 49.8, rev: 3.9, margin: 26.4, growth: 24.2, filing: "Form 10-Q (Filed Nov 2026), Note 7 & MD&A p. 29", mcap: 52.4, debt: 1.0, cash: 3.6, fcf: 28.3 },
  { name: "CrowdStrike", ticker: "CRWD", ev: 84.2, rev: 5.6, margin: 29.1, growth: 22.7, filing: "Form 10-Q (Filed Sept 2026), Note 9 & MD&A p. 34", mcap: 86.9, debt: 0.8, cash: 3.5, fcf: 31.2 },
  { name: "Cloudflare", ticker: "NET", ev: 63.5, rev: 2.6, margin: 21.3, growth: 27.0, filing: "Form 10-Q (Filed Nov 2026), Note 5 & MD&A p. 41", mcap: 63.9, debt: 1.9, cash: 2.3, fcf: 16.8 },
  { name: "HubSpot", ticker: "HUBS", ev: 33.1, rev: 3.4, margin: 22.6, growth: 18.3, filing: "Form 10-Q (Filed Nov 2026), Note 10 & MD&A p. 27", mcap: 34.8, debt: 0.5, cash: 2.2, fcf: 20.1 },
];

export const COMP_COLS = ["ev", "rev", "mult", "margin", "growth", "r40"] as const;
export type CompCol = (typeof COMP_COLS)[number];
export const COMP_LABELS: Record<CompCol, string> = { ev: "EV ($B)", rev: "NTM Rev ($B)", mult: "EV / NTM Rev", margin: "NTM EBITDA Margin", growth: "YoY Rev Growth", r40: "Rule of 40" };

export function compValue(c: Comp, col: CompCol): number {
  switch (col) {
    case "ev": return c.ev;
    case "rev": return c.rev;
    case "mult": return c.ev / c.rev;
    case "margin": return c.margin;
    case "growth": return c.growth;
    case "r40": return c.growth + c.fcf;
  }
}
export function fmt(col: CompCol, v: number): string {
  if (col === "ev" || col === "rev") return `$${v.toFixed(1)}`;
  if (col === "mult") return `${v.toFixed(1)}x`;
  if (col === "r40") return v.toFixed(1);
  return `${v.toFixed(1)}%`;
}
export function mean(xs: number[]) { return xs.reduce((a, b) => a + b, 0) / xs.length; }
export function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}

export function compCitation(c: Comp, col: CompCol): Citation {
  const source = `${c.name}${c.ticker === "CRWD" ? " Holdings" : ""}, Inc. — ${c.filing}`;
  const v = fmt(col, compValue(c, col));
  switch (col) {
    case "ev": return { source, highlight: `$${c.cash.toFixed(1)} billion`, excerpt: `As of the end of the quarter, we had cash, cash equivalents and short-term investments of $${c.cash.toFixed(1)} billion and aggregate principal of senior notes outstanding of $${c.debt.toFixed(1)} billion. Market capitalization reflects shares outstanding per cover page × closing price on Dec 3, 2026.`, formula: `EV ($${c.ev.toFixed(1)}B) = Market Cap ($${c.mcap.toFixed(1)}B) + Total Debt ($${c.debt.toFixed(1)}B) − Cash & ST Inv ($${c.cash.toFixed(1)}B)` };
    case "rev": return { source: `${source}; FactSet consensus (Dec 3, 2026)`, highlight: `$${c.rev.toFixed(1)}B`, excerpt: `Total revenue for the quarter grew ${c.growth.toFixed(0)}% year-over-year. Next-twelve-months consensus revenue of $${c.rev.toFixed(1)}B is calendarized from FY guidance reiterated in the MD&A outlook section.`, formula: `NTM Rev ($${c.rev.toFixed(1)}B) = Σ consensus revenue, Q4 FY26 → Q3 FY27 (calendarized)` };
    case "mult": return { source, highlight: `$${c.cash.toFixed(1)} billion`, excerpt: `As of the end of the quarter, we had cash, cash equivalents and short-term investments of $${c.cash.toFixed(1)} billion and aggregate principal of senior notes outstanding of $${c.debt.toFixed(1)} billion. Market capitalization reflects shares outstanding per cover page × closing price on Dec 3, 2026.`, formula: `EV ($${c.ev.toFixed(1)}B) = Market Cap ($${c.mcap.toFixed(1)}B) + Total Debt ($${c.debt.toFixed(1)}B) − Cash & ST Inv ($${c.cash.toFixed(1)}B)\nEV / NTM Rev (${v}) = $${c.ev.toFixed(1)}B ÷ $${c.rev.toFixed(1)}B` };
    case "margin": return { source, highlight: `${c.margin.toFixed(1)}%`, excerpt: `Non-GAAP operating income excludes stock-based compensation, amortization of acquired intangibles and acquisition-related expenses. NTM adjusted EBITDA margin of ${c.margin.toFixed(1)}% reflects D&A add-back per Note on Property & Equipment.`, formula: `NTM EBITDA Margin = NTM Adj. EBITDA ($${(c.rev * c.margin / 100).toFixed(2)}B) ÷ NTM Rev ($${c.rev.toFixed(1)}B)` };
    case "growth": return { source, highlight: `${c.growth.toFixed(1)}%`, excerpt: `Revenue increased ${c.growth.toFixed(1)}% compared to the same period in the prior fiscal year, driven primarily by subscription revenue from new and existing customers.`, formula: `YoY Growth = (Q Rev FY26 ÷ Q Rev FY25) − 1 = ${c.growth.toFixed(1)}%` };
    case "r40": return { source, highlight: `${c.fcf.toFixed(1)}%`, excerpt: `Free cash flow margin of ${c.fcf.toFixed(1)}% (net cash from operating activities less purchases of property and equipment and capitalized internal-use software).`, formula: `Rule of 40 (${v}) = YoY Rev Growth (${c.growth.toFixed(1)}%) + FCF Margin (${c.fcf.toFixed(1)}%)` };
  }
}

export type Risk = "High" | "Standard" | "Clear";
export interface VdrRow { doc: string; file: string; coc: string; port: string; basket: string; risk: Risk; section: string; clause: string }
export const VDR: VdrRow[] = [
  { doc: "2024 First Lien Term Loan", file: "VDR 4.2.1 — First Lien Credit Agreement dated Mar 14, 2024 ($1.85B TLB, SOFR + 325)", coc: "Event of Default on acquisition of >35% voting stock", port: "None — no portability", basket: "Greater of $425M / 1.0x LTM EBITDA", risk: "High", section: "§8.01(k) & §1.01 \"Change of Control\"", clause: "\"Change of Control\" means (a) any Person or group, other than the Permitted Holders, shall have acquired beneficial ownership of more than 35% of the aggregate ordinary voting power represented by the issued and outstanding Equity Interests of Holdings…" },
  { doc: "2025 Revolving Credit Facility", file: "VDR 4.2.3 — Revolving Credit Agreement dated Jun 2, 2025 ($350M RCF)", coc: "EoD; cross-referenced to TLB definition", port: "Lender consent (Required Lenders >50%)", basket: "Greater of $150M / 35% LTM EBITDA", risk: "High", section: "§7.01(j) & §10.01", clause: "Upon the occurrence of a Change of Control (as defined in the Term Loan Agreement), the Administrative Agent may, and at the request of the Required Lenders shall, terminate the Commitments…" },
  { doc: "Senior Notes due 2029", file: "VDR 4.3.1 — Indenture for 6.125% Senior Notes due 2029 ($600M)", coc: "101% put upon CoC + Rating Decline", port: "Double-trigger; portable if ≤5.50x Net Leverage", basket: "Ratio debt at ≤6.00x Consolidated Leverage", risk: "Standard", section: "§4.14 \"Offer to Repurchase Upon Change of Control Triggering Event\"", clause: "Upon the occurrence of a Change of Control Triggering Event, each Holder shall have the right to require the Issuer to repurchase all or any part of such Holder's Notes at a purchase price in cash equal to 101% of the aggregate principal amount thereof…" },
  { doc: "Sponsor Management Agreement", file: "VDR 6.1.4 — Management Services Agreement with Sponsor dated Mar 14, 2024", coc: "Terminates; accelerated fee due", port: "N/A", basket: "Not applicable", risk: "Standard", section: "§5.2 Termination Fee", clause: "Upon consummation of a Change of Control, this Agreement shall terminate and the Company shall pay the Sponsor a lump-sum fee equal to the net present value of annual fees ($4.5M p.a.) remaining through the seventh anniversary…" },
  { doc: "Cloud Infrastructure MSA", file: "VDR 9.4.2 — Master Services Agreement with hyperscale cloud provider dated Jan 8, 2025", coc: "Assignment permitted to successor", port: "Freely assignable on merger", basket: "Not applicable", risk: "Clear", section: "§14.3 Assignment", clause: "Either party may assign this Agreement without consent in connection with a merger, acquisition, corporate reorganization or sale of all or substantially all of its assets, provided the assignee assumes all obligations hereunder…" },
];
export const VDR_COLS = ["coc", "port", "basket", "risk"] as const;
export type VdrCol = (typeof VDR_COLS)[number];
export const VDR_LABELS: Record<VdrCol, string> = { coc: "Change-of-Control Trigger", port: "Portability / Carve-Out", basket: "Permitted Debt Basket", risk: "Risk Flag" };

export function vdrCitation(r: VdrRow, col: VdrCol): Citation {
  if (col === "basket") return { source: `${r.file}, §7.03(b)`, highlight: r.basket, excerpt: `Indebtedness in an aggregate principal amount at any time outstanding not to exceed the ${r.basket} (as of the most recently ended Test Period), plus an unlimited amount subject to pro forma compliance with the First Lien Net Leverage Ratio.`, formula: `Basket headroom = $425M − $112M drawn (Schedule 7.03) = $313M available` };
  return { source: `${r.file}, ${r.section}`, highlight: col === "risk" ? r.risk : r.clause.slice(1, 40), excerpt: r.clause, formula: col === "risk" ? `Risk = f(EoD trigger: ${r.risk === "High" ? "Yes" : "No"}, Portability: ${r.port.split(" ")[0]}) → ${r.risk}` : `Clause matched: ${r.section} · Defined term resolved via §1.01` };
}

export interface CapexRow { co: string; fy24: number; fy25: number; note: string }
export const CAPEX: CapexRow[] = [
  { co: "ServiceNow (NOW)", fy24: 0.85, fy25: 1.21, note: "10-K FY25, Item 7 — 'Investments in GPU capacity for Now Assist'" },
  { co: "Snowflake (SNOW)", fy24: 0.31, fy25: 0.58, note: "10-K FY25, Note 7 — Capitalized internal-use software (Cortex AI)" },
  { co: "Datadog (DDOG)", fy24: 0.12, fy25: 0.19, note: "10-K FY25, Item 7 — 'Bits AI inference infrastructure'" },
  { co: "CrowdStrike (CRWD)", fy24: 0.26, fy25: 0.41, note: "10-K FY25, Item 7 — 'Charlotte AI data center build-out'" },
];
