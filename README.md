# Rogodealprototype

Build a high-craft, interactive React + Tailwind CSS web application called "Rogo — First-Run Deal Room & Comps Accelerator" designed for institutional finance professionals (Investment Banking Analysts, Private Equity Associates, and Hedge Fund Analysts) and showcasing B2B enterprise Growth & Monetization mechanics.

### AESTHETIC & DESIGN SYSTEM
- Institutional finance aesthetic inspired by modern Wall Street research terminals and Rogo's brand: deep forest green primary (#0F2922), warm alabaster/off-white workspace background (#F8F9F7), crisp white cards (#FFFFFF) with subtle 1px hairline borders (#E2E6E3), muted slate secondary text (#52605B), and refined emerald/amber status accents (#15803D / #B45309).
- Typography: Clean geometric sans-serif (Inter) for UI/navigation paired with tabular monospace (JetBrains Mono) for all financial multiples, dollar figures, credit counts, and SEC filing citations.
- Zero lorem ipsum. Every single number, footnote, ticker, and legal clause must use realistic institutional finance data.
- Keep everything self-contained in clean React state so every button, toggle, cell click, modal, and drawer works smoothly without external APIs.

### TOP NAVIGATION BAR (PERSISTENT)
1. Left: Minimalist "ROGO" wordmark with a subtle pill badge: `Deal Room Accelerator • Growth Prototype`.
2. Center: Subtle 3-step horizontal progress indicator (`1. Connect Sources` → `2. Run Cited Playbook` → `3. Deal Team Share`) that updates automatically as the user progresses, and also allows jumping directly between steps.
3. Right:
   - **Deal-Team Credit Meter Pill:** Displays `Deal Pool: 42 / 50 Credits Remaining` (updates dynamically when workflows run, e.g., deducting 8 credits for Trading Comps or 15 credits for VDR Audit). Clicking this pill opens the **Monetization & Expansion Drawer**.
   - **Growth PM Lens Toggle:** A clean toggle switch (`Analyst Experience` | `PM Growth Lens`) that reveals subtle dotted annotation callouts explaining the growth/monetization hypothesis behind each module when enabled (default: OFF so the first impression is pure, authentic product craft).

### STEP 1: ROLE-BASED ONBOARDING & 1-CLICK DATA CONNECTIONS (<60s TO VALUE)
- **Header:** "Configure your deal workspace" with subtitle "Select your seat to preload institutional playbooks and bypass IT provisioning bottlenecks."
- **Seat Selector (3 Interactive Cards):**
  1. `Investment Banking Analyst` — Focus: Public Comps, Precedent Transactions, CIM Drafting (Preloads "Project Titan — Sell-Side M&A")
  2. `Private Equity Associate` — Focus: LBO Diligence, Credit Agreement Audits, QoE Checks (Preloads "Project Harbor — LBO Diligence")
  3. `Hedge Fund Analyst` — Focus: Earnings Revisions, 10-K Risk Diffs, Margin Drivers (Preloads "Q3 Software Coverage — Long/Short")
  *(Selecting a seat dynamically updates the recommended default playbook and context banner).*
- **Data & Tool Connection Panel (Solving Day-1 IT Delays):**
  - Show 3 realistic institutional connectors with toggle switches and dual-state badges:
    1. **Virtual Data Room (Intralinks / Datasite):** Toggle defaults to `Instant Sandbox VDR Loaded (14 Credit & M&A Docs)` with an option to simulate `Connect Firm SSO (Pending IT)`.
    2. **SEC EDGAR Filings (10-K / 10-Q Live Feed):** Toggle defaults to `Connected • FY25/Q3 2026 Filings Indexed`.
    3. **Rogo Excel Add-In (Dynamic Formula Sync):** Toggle defaults to `Ready • =ROGO.COMP() & =ROGO.CITE() Enabled`.
  - Include a subtle trust callout: *"Zero-retention enterprise enclave • Model training disabled • Cell-level audit trail enforced."*
- **Primary CTA Button:** `Launch Deal Workspace →` (advances smoothly to Step 2).

### STEP 2: CITATION-BACKED AGENT PLAYBOOKS (ZERO-HALLUCINATION WORKSPACE)
- **Top Playbook Selector Bar (2 Interactive 1-Click Playbooks + Custom Input):**
  - **Playbook A (8 Credits):** `Build 6-Company Enterprise SaaS Trading Comps Strip (Latest 10-Qs)`
  - **Playbook B (15 Credits):** `Audit Change-of-Control & Debt Baskets Across 14 VDR Credit Agreements`
  - **Simulated Custom Prompt Input:** Pre-filled realistic bar where users can also click "Run" on a 3rd quick lookup (`Compare FY24 vs. FY25 AI R&D CapEx disclosures across peers` — `2 Credits`).
  - Clicking any playbook runs a brief, crisp 600ms step-by-step agent trace (`Parsing 10-Q XBRL tables...` → `Normalizing NTM EV/Revenue & Rule of 40...` → `Verifying 24 cell-level citations...`), deducts the exact credits from the top-nav Credit Meter, and renders the output.
- **Main Split Workspace (65% Left Data Grid / 35% Right Source Inspector):**
  - **Left Pane — Institutional Output Table:**
    - If **Playbook A (Trading Comps)** is active: Render a crisp Wall Street comps table for 6 real enterprise software companies (`ServiceNow (NOW)`, `Snowflake (SNOW)`, `Datadog (DDOG)`, `CrowdStrike (CRWD)`, `Cloudflare (NET)`, `HubSpot (HUBS)`) with columns: `Company (Ticker)`, `Enterprise Value ($B)`, `NTM Revenue ($B)`, `EV / NTM Rev`, `NTM EBITDA Margin`, `YoY Rev Growth`, and `Rule of 40`, plus `Mean` and `Median` summary rows. Every numerical cell has a subtle emerald citation indicator dot.
    - If **Playbook B (VDR Credit Audit)** is active: Render a clean diligence matrix across 5 key agreements (`2024 First Lien Term Loan`, `2025 Revolving Credit Facility`, `Senior Notes due 2029`, `Sponsor Management Agreement`, `Cloud Infrastructure MSA`) with columns: `Document`, `Change-of-Control Trigger`, `Portability / Carve-Out`, `Permitted Debt Basket`, and `Risk Flag` (`High`, `Standard`, `Clear`).
  - **Right Pane — Interactive Source Citation & Audit Drawer:**
    - Clicking ANY cell in the table immediately highlights that cell in deep forest green and updates the Right Pane to display:
      - Exact Filing/Document Name (e.g., `CrowdStrike Holdings, Inc. — Form 10-Q (Filed Sept 2026), Note 9 & MD&A p. 34`)
      - Verbatim highlighted excerpt showing the raw reported numbers or legal clause
      - Formula audit trail (e.g., `EV ($84.2B) = Market Cap ($86.9B) + Total Debt ($0.8B) - Cash & ST Inv ($3.5B)`)
      - `Verify & Lock Cell` checkmark button so analysts can sign off for MD review.
- **Bottom Action Bar:** `Export Dynamic Workbook (.xlsx) & Share with Deal Team →` (advances to Step 3 and opens the viral team expansion flow).

### STEP 3: VIRAL TEAM-TO-FIRM EXPANSION LOOP
- **Header:** "Share live-updating workbook with your deal team"
- **Left Card — Deal-Team Seat Multiplier:**
  - Interactive role-based invite builder where the user can click `+ Add Seat` for realistic deal hierarchy roles:
    - `Managing Director (Read & Audit View — 0 Credits)`
    - `Vice President (Review & Comment — Shared Pool)`
    - `Deal Associate (Full Agent Access — Shared Pool)`
    - `2nd Analyst (Co-Modeler — Shared Pool)`
  - Pre-populate 1 invited VP (`Marcus Vance, VP — TMT Coverage`) and let the user toggle/add 2–3 more team members with instant visual feedback showing `Deal Team Activation: 4 / 5 Seats Active`.
- **Right Card — Live Network Effect & Excel Sync Preview:**
  - Show a crisp visual preview of how the exported Excel workbook embeds live `=ROGO.CITE()` links: when the VP opens the `.xlsx` file and clicks any number, it prompts instant 1-click SSO seat activation into the deal team's workspace without IT friction.
  - Include an interactive simulation button: `Simulate VP Opening Workbook` -> triggers a live toast notification (`Marcus Vance (VP) opened Project_Titan_Comps_v1.xlsx and verified 3 citations — +1 Active Deal Seat`).

### SLIDE-OVER DRAWER: DEAL-TEAM CREDIT METER & ENTERPRISE EXPANSION LENS
Triggered when clicking the top-right `Deal Pool: XX / 50 Credits Remaining` pill (or a "View Pricing & Expansion Triggers" button):
1. **Top Section — Frictionless Deal-Team Usage & Overdraft Protection:**
   - Visual progress bar of current deal-team credit consumption broken down by workflow complexity (`High-Compute Multi-Doc VDR Audits: 15 cr`, `Trading Comps Strips: 8 cr`, `10-K/10-Q Lookups: 1–2 cr`).
   - **Never Block a Banker at 1 AM Rule:** Toggle showing `Auto-Buffer Overdraft Active (+25 Grace Credits)` with copy explaining why hard paywalls during live M&A deals kill trust, replaced by smart post-deal pool top-ups.
   - Interactive `Simulate 1-Click Deal Pool Top-Up (+100 Credits)` button.
2. **Bottom Section — Enterprise Land-and-Expand Conversion Triggers (Growth PM View):**
   - Clean telemetry scorecard showing when a single deal team hits enterprise conversion readiness:
     - `Active Deal Seats:` 4 / 4 (Threshold: ≥3 seats) ✅
     - `Citation Audit Clicks:` 19 clicks (High trust validation) ✅
     - `Cross-Group Workbook Shares:` 2 groups (TMT + Leveraged Finance) ✅
   - Displays automated Enterprise Upgrade Trigger: *"Account qualified for Firm-Wide Enterprise Rate Card ($X/seat + pooled compute). Ready to route warm expansion brief to Account Executive."*

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://rogodealprototype.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/79da689e-9e7d-4ea5-bad1-3f17a97b9751).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
