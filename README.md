# Rogo Deal Room — illustrative product prototype

A client-side React prototype exploring role-based deal workflows, financial-data review, project-credit UX, and team-expansion hypotheses.

## Important limitations and safe use

**This is a demonstration only, not a production financial-services application.**

- All company financial figures, valuation inputs, CapEx figures, contract summaries, credit balances, workflow runs, and collaboration events are synthetic or illustrative.
- No SEC EDGAR feed, market-data provider, FactSet feed, executed VDR agreement, debt schedule, spreadsheet add-in, identity provider, SSO, email, or external connector is integrated.
- The source inspector displays provenance warnings and illustrative calculations. It does not provide verified citations, legal interpretations, investment research, or audit evidence.
- No authentication, authorization, encryption-at-rest policy, retention/deletion control, model-training control, regulatory control framework, server-side audit log, or durable transaction ledger is implemented.
- The illustrative credit model starts each project with 100 credits; demo playbook assumptions are 25 credits for trading comps, 40 credits for multi-document VDR/debt review, and 8 credits for the CapEx comparison, with a 20-credit grace buffer and +100-credit admin-approved expansion simulation. A 60–70 credit high-complexity multi-document scenario is a future illustrative tier, not a current playbook. These are prototype design assumptions, not Rogo pricing or validated production economics. Credits, grace usage, top-ups, team seats, reviews, and expansion qualification are local UI simulations. No payment, invoice, contract, seat provisioning, or commercial qualification occurs.
- CSV export is a static snapshot of illustrative values. It is not an XLSX workbook and contains no live formulas or source links.

**Do not enter MNPI, confidential client information, personal data, credentials, or any non-public deal-room documents. Do not rely on outputs for investment, legal, accounting, credit, regulatory, or client decisions.** Any real deployment would require firm security and legal review, approved data access, source-level verification, appropriate controls, and validated operating procedures.

## Prototype scope

- Role-based starting points for investment banking, private equity, and hedge fund workflows.
- Illustrative trading-comps, mock covenant-review, and CapEx comparison screens.
- Trading-comps methodology labels a synthetic valuation snapshot, a distinct NTM forward-estimate window, and an LTM operating-metric period.
- EV reconciles to synthetic market capitalization plus debt less cash; EV / NTM revenue and Rule of 40 are derived from displayed inputs.
- Rule of 40 is explicitly defined as LTM revenue growth plus LTM free-cash-flow margin; NTM EBITDA margin is kept separate.
- CSV comps exports include period labels and synthetic-data classification.
- Dedicated PM Growth Lens with executive readout, five-stage adoption journey, explicit evidence requirements, proposed event contract, pricing experiment, guardrails, and expansion opportunity bets.
- Repeat-engagement demo signal distinguishes workflow completions across separate local demo sessions; team activity, cross-group usage, and commercial expansion remain explicitly unverified or uninstrumented.
- Transparent formula examples and explicit source-unavailable notices.
- Local project-credit meter and grace-buffer interaction.
- Simulated team invitations, review events, and expansion signals.
- Static CSV export and resettable demo state.

## Development

Requirements: Node.js and npm.

```sh
npm install
npm run dev
```

Validation commands:

```sh
npm test
npm run lint
npm run build
```

The app is self-contained and has no production backend. A successful local build or test run does not establish financial-data accuracy, legal correctness, security, regulatory compliance, or production readiness.
