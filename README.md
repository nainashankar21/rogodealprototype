# Rogo Deal Room — illustrative product prototype

A client-side React prototype of an institutional-finance deal workspace. It demonstrates role-based analyst entry points, inspectable (but synthetic) financial workflows, project-level credit controls, saved deal artifacts, simulated team collaboration, and a PM Growth Lens that explains the product and its adoption hypotheses.

**Live demo:** https://rogodealprototype.vercel.app  
**Repository:** https://github.com/nainashankar21/rogodealprototype  
**Primary branch:** `main`

## Product walkthrough

The prototype is organized around three Deal Room steps. The PM Growth Lens is a separate product-rationale view that follows the same workflow navigation.

### 1. Connect Sources — configure a deal workspace

Choose one of three role-based starting points:

| Persona | Example project | Recommended starting workflow |
|---|---|---|
| Investment Banking Analyst | Project Titan — Sell-Side M&A | Trading comps |
| Private Equity Associate | Project Harbor — LBO Diligence | Mock VDR / debt review |
| Hedge Fund Analyst | Q3 Software Coverage — Long/Short | Trading comps |

Each persona loads a sample deal context and relevant playbook recommendation. The source/connectors area is a guided demo workspace—not a live integration setup. There is no live EDGAR, market-data, FactSet, VDR, spreadsheet, or external data connection.

### 2. Run Demo Playbook — generate and inspect illustrative work

The demo includes three playbooks:

| Playbook | Credit assumption | What it previews |
|---|---:|---|
| Trading comps | 25 credits | Six-company enterprise SaaS comps, derived EV / NTM revenue, NTM EBITDA margin, LTM revenue growth, and Rule of 40 |
| Mock VDR / debt review | 40 credits | Fictional agreement summaries for change-of-control, portability, permitted-debt-basket, and risk review |
| CapEx comparison | 8 credits | Synthetic FY24 vs. FY25 CapEx inputs and calculated year-over-year changes |

**Trading-comps conventions shown in the UI**
- The valuation snapshot date, NTM forward-estimate window, and LTM operating-metric period are labeled separately.
- Enterprise value is reconciled as synthetic market capitalization + debt − cash.
- EV / NTM revenue is derived from the displayed EV and NTM revenue inputs.
- Rule of 40 is defined here as LTM revenue growth + LTM free-cash-flow margin. NTM EBITDA margin is displayed separately and is not used in that Rule of 40 calculation.
- Mean and median values are calculated across the six illustrative companies.

**Source inspection and export**
- Select a displayed value to inspect its classification, period, illustrative source notice, and calculation/formula context. These are provenance warnings and formula explanations—not verified citations or source evidence.
- Export the current illustrative dataset as CSV. The export is a static snapshot, not an Excel workbook, live spreadsheet, or linked model.
- Selecting a previously completed playbook opens its saved output without using credits. Explicitly re-running it creates another demo run and deducts the playbook's credit assumption.

### Project credits and Watchtower

Each new project simulation starts with a 100-credit pool. The UI models:
- 25 credits for trading comps, 40 for mock VDR / debt review, and 8 for CapEx comparison.
- An optional 20-credit grace buffer (the demo's Auto-Buffer Overdraft control).
- A simulated request and approval for a +100-credit pool expansion.
- Per-playbook usage and a project-level remaining/total balance.

These values are illustrative product-design assumptions, not Rogo pricing, a published credit schedule, or validated unit economics. The Watchtower's thresholds and expansion qualification are local demo logic only. No billing, payment, invoice, administrator approval, contract, or procurement action takes place.

### 3. Team Simulation — model a deal-team handoff

After at least one playbook has completed successfully, the prototype lets the analyst continue to a simulated team-adoption view. It demonstrates:
- Adding analyst, associate, VP, and MD role examples with different conceptual access patterns.
- A simulated Leveraged Finance group handoff / read-and-audit view.
- A preview of the latest successfully generated playbook output (a selection without execution does not replace the preview).
- A simulated VP review and approval interaction.
- Example adoption and expansion signals in Watchtower.

No invitation is sent, no real user or seat is provisioned, no permissions are enforced, and no file is actually shared. The role descriptions are workflow concepts, not implemented authorization policies.

## PM Growth Lens

The PM Growth Lens is a product-management view of the Deal Room. It contains:
- Product rationale for Connect Sources, Run Demo Playbook, and Team Simulation, including the analyst problem, product decision, rationale, intended outcome, and trade-off.
- A proposed progression from first value to repeat value, team value, and account value, with evidence needed at each stage.
- Local demo activity metrics, measurement requirements, risks, a contextual-credit-pricing experiment proposal, and a PM recommendation.
- A repeat-session walkthrough tied to saved deal outputs.

### Repeat-session behavior and metric definitions

The return-session flow intentionally distinguishes three different events:

1. **Start a session:** demonstrates a new visit to the existing deal. A return session can be started whenever the existing deal workspace is open; no new Analyst Lens playbook needs to be completed first. Starting a session does not count as completed work and does not increase the completed-session metric.
2. **Complete work:** a playbook must finish successfully in that session. One completed playbook is sufficient; the analyst does not need to complete every playbook.
3. **Return to saved work:** any prior deal outputs can be reopened from the Deal Room without rerunning the workflow or deducting credits. If the deal has no saved output yet, the user can still start a return session and run the first playbook there.

The **Start return session** control is available whenever the existing deal is open in the PM Growth Lens, even if no playbook has been completed in the current session—or if the deal has no saved output yet. Starting a return session changes the session number but does not increase **Sessions with completed work**. That metric counts distinct local session IDs in which at least one workflow completed. For example, if Session 1 contains completed work and the user starts Session 2 without running anything, the metric remains 1; completing a playbook in Session 2 moves the count to 2. **Completed workflows** counts successful demo playbook runs; it is not a count of unique sessions or users.

These are illustrative in-browser events, not customer retention, cohort analysis, validated customer value, or production telemetry.

## Data, state, and persistence

- The application is a client-side React experience with no production backend or server-side application data store.
- Saved playbook run metadata is stored in browser `localStorage`, scoped by the selected persona/project key (for example, `rogo-demo-results:ib`). It includes run number, generated timestamp, snapshot label, and session number.
- Other simulation state—including the current session number, completed-session IDs, credit balances/usage, selected workflow, and team simulation state—is held in the running browser application. Do not assume that this state is durable across a page reload or shared with another browser/device.
- The saved-output metadata does not represent a durable, immutable financial work product or a production artifact store. The displayed results are generated from bundled synthetic data.
- Clearing browser storage removes the saved local run metadata. Different browser profiles/devices do not share this demo state.

## Trust, governance, and limitations

**This is a demonstration only, not a production financial-services application.**

- All company financial figures, valuation inputs, CapEx figures, contract summaries, credit balances, workflow runs, and collaboration events are synthetic or illustrative.
- No SEC EDGAR feed, market-data provider, FactSet feed, executed VDR agreement, debt schedule, spreadsheet add-in, identity provider, SSO, email, or external connector is integrated.
- The source inspector does not provide verified citations, legal interpretations, investment research, or audit evidence. The VDR content is fictional and is not extracted from executed agreements.
- No authentication, authorization, encryption-at-rest policy, retention/deletion control, model-training control, regulatory control framework, server-side audit log, or durable transaction ledger is implemented.
- Team invitations, role access, group sharing, reviews, approvals, seat counts, and expansion qualification are simulated locally. Do not infer teammate adoption, trust, or commercial readiness from these interactions.
- The contextual-credit-pricing A/B test is a proposal only. The prototype does not randomize users, run an experiment, or collect experiment results.
- CSV export is a static snapshot of illustrative values. It is not an XLSX workbook and contains no live formulas or source links.

**Do not enter MNPI, confidential client information, personal data, credentials, or any non-public deal-room documents. Do not rely on outputs for investment, legal, accounting, credit, regulatory, or client decisions.** Any real deployment would require firm security and legal review, approved data access, source-level verification, appropriate controls, and validated operating procedures.

## Technology and repository layout

- **UI:** React 19, TypeScript, Tailwind CSS 4, Radix UI primitives, and Lucide icons.
- **App/runtime:** Vite with TanStack Start/Router.
- **Tests:** Vitest, Testing Library, and jsdom.
- **Package manager / CI:** Bun with the committed `bun.lock`; GitHub Actions installs with `bun install --frozen-lockfile`, runs regression tests, and builds the production bundle.

Relevant files:

| Path | Purpose |
|---|---|
| `src/routes/index.tsx` | Root route and page metadata; mounts the Deal Room |
| `src/components/rogo/DealRoom.tsx` | Main workflow, persona/project state, playbook execution, saved outputs, credits, team simulation, and CSV export |
| `src/components/rogo/GrowthLens.tsx` | PM Growth Lens, adoption hypotheses, repeat-session flow, and local demo metrics |
| `src/components/rogo/data.ts` | Personas, playbook definitions, synthetic datasets, formulas, and source-inspection copy |
| `src/test/deal-room.test.tsx` | Regression tests for calculations, playbook/credit behavior, saved outputs, team flow, and repeat-session rules |
| `.github/workflows/validate.yml` | CI validation on pushes and pull requests targeting `main` |
| `vercel.json` | Vercel install and production-build commands |

## Run locally

Requirements: Node.js and [Bun](https://bun.sh/).

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Validate changes

```sh
bun run test
bun run lint
bun run build
```

The GitHub Actions workflow currently runs the regression test suite and production build on pushes and pull requests to `main`. Lint is available locally but is not a step in that workflow.

## Deployment

The repository includes Vercel configuration. Vercel uses:

- Install command: `bun install --frozen-lockfile`
- Build command: `bun run build`

The live demo URL above is the configured prototype destination. A successful deployment or build confirms that the frontend can be served; it does not establish financial-data accuracy, legal correctness, security, regulatory compliance, or production readiness.
