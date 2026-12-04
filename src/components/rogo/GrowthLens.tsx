import { useMemo, useState } from "react";
import { PLAYBOOKS } from "./data";
import { Activity, ArrowRight, Beaker, CircleHelp, Gauge, ShieldAlert, Users } from "lucide-react";
import type { PlaybookId } from "./data";

type SavedOutput = { runNumber: number; generatedAt: string; snapshotLabel: string; sessionNumber?: number };
type Props = {
  savedOutputs: Record<PlaybookId, SavedOutput[]>; onReturnToDealRoom: () => void;
  project: string; persona: string; activePlaybook: PlaybookId | null;
  activeStepIndex: number; onActiveStepChange: (index: number) => void;
  completedWorkflows: number; workflowSessionIds: number[]; sessionNumber: number;
  onStartNextSession: () => void; activeSeats: number; shares: number;
  auditClicks: number; stakeholderApproved: boolean;
  usage: Record<PlaybookId, number>; remainingCredits: number; totalCredits: number;
};

type Decision = { number: string; title: string; area: string; problem: string; decision: string; rationale: string; outcome: string; tradeoff: string; };
const steps: { id: string; label: string; intro: string; decisions: Decision[] }[] = [
  { id: "sources", label: "1. Connect Sources", intro: "Establish a credible starting point: reduce setup friction while making the evidence behind financial outputs inspectable.", decisions: [
    { number: "01", title: "Role-based starting points", area: "Onboarding", problem: "Starting from a blank workspace can add setup and decision friction before an analyst reaches a useful workflow.", decision: "Preload a role-specific deal context and recommend a relevant starting playbook.", rationale: "Give the analyst a concrete next step instead of asking them to configure the entire workspace first.", outcome: "Reduce time to first useful workflow.", tradeoff: "Relevant defaults can accelerate onboarding, but may feel restrictive when the analyst's immediate task differs." },
    { number: "02", title: "Source inspection and review", area: "Trust & control", problem: "Financial outputs need to be inspected, challenged, and reviewed before they can inform consequential work.", decision: "Expose source classification and calculation details close to the underlying data, with an explicit review action.", rationale: "Keep evidence and calculation context close to the number being evaluated; do not imply that an output is self-validating.", outcome: "Support analyst oversight and make evidence easier to challenge.", tradeoff: "More reviewability adds interaction overhead. Synthetic demo values do not establish source accuracy or production-grade provenance." },
  ]},
  { id: "playbook", label: "2. Run Demo Playbook", intro: "Make the cost and value of analytical work legible, then preserve the result as a reusable project artifact.", decisions: [
    { number: "03", title: "Deliverable-based credit pricing", area: "Usage economics", problem: "Abstract consumption units make it difficult to anticipate the cost of completing a task.", decision: "Show credit costs beside specific playbooks and their expected deliverables.", rationale: "Connect consumption to a banker-recognizable unit of work rather than asking users to reason about credits in isolation.", outcome: "Make workflow costs more predictable and support deal-level budgeting.", tradeoff: "Transparency can build confidence, but showing a cost before execution may increase hesitation." },
    { number: "04", title: "Saved project outputs", area: "Workflow continuity", problem: "Losing access to completed work when switching workflows can create repetitive effort and unnecessary reruns.", decision: "Preserve project outputs and let the analyst reopen a saved result without rerunning the playbook.", rationale: "Treat generated work as a project artifact that should remain accessible, not as a transient screen state.", outcome: "Support continuity and avoid redundant execution and credit deduction.", tradeoff: "Saved outputs need clear versioning, freshness, and provenance. This prototype stores run metadata and synthetic results locally in the browser, not shared immutable snapshots." },
  ]},
  { id: "team", label: "3. Team Simulation", intro: "Extend individual analyst utility into a deal-team workflow without overstating what simulated access or approval proves.", decisions: [
    { number: "05", title: "Role-based team access", area: "Collaboration", problem: "Deal teams include stakeholders who need different levels of participation, from analysis to review.", decision: "Demonstrate analyst, associate, VP, and MD access patterns, including review-oriented roles.", rationale: "Model collaboration around the stakeholder's job instead of assuming every participant needs the same capabilities.", outcome: "Show how an individual workflow could extend into a broader deal-team process.", tradeoff: "Granular collaboration introduces permissioning, confidentiality, audit, and governance requirements. Access and approval in this prototype are simulated only." },
    { number: "06", title: "Reusable deal artifacts", area: "Workflow continuity", problem: "Reviewers need a consistent artifact to inspect rather than a recreated or detached result.", decision: "Carry the latest successfully generated output into the team review simulation.", rationale: "Keep team review anchored to the work the analyst actually generated.", outcome: "Reduce handoff ambiguity and support review continuity.", tradeoff: "Real collaboration requires shared persistence, version control, permissions, and an auditable review trail; this prototype simulates the handoff." },
  ]},
];

const growthSteps = [
  { title: "First value", detail: "Complete a relevant financial workflow.", evidence: "Demo completion is observable here; analyst value is not yet validated." },
  { title: "Repeat value", detail: "Reopen and build on previous work across sessions.", evidence: "Separate local demo sessions can be simulated; real retention is not measured." },
  { title: "Team value", detail: "Bring other deal-team members into review.", evidence: "Seats and group access are simulated; teammate activity is not instrumented." },
  { title: "Account value", detail: "Expand workflows across teams when utility is established.", evidence: "Requires validated usage plus authoritative commercial records." },
];

export function GrowthLens(p: Props) {
  const [sessionStarted, setSessionStarted] = useState(false);
  const sessions = useMemo(() => new Set(p.workflowSessionIds).size, [p.workflowSessionIds]);
  const hasSavedOutputs = Object.values(p.savedOutputs).some((runs) => runs.length > 0);
  const selected = steps[p.activeStepIndex] ?? steps[0];
  const startSession = () => { p.onStartNextSession(); setSessionStarted(true); };
  return <section aria-label="PM Growth Lens" className="animate-in fade-in duration-300 space-y-6">
    <header className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">Product rationale · Analyst Experience</div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">PM Growth Lens</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">Why each stage of the Deal Room is designed this way—and how analyst utility could translate into repeat and team adoption.</p>
          <p className="mt-2 text-xs text-muted-foreground">{p.project} · {p.persona} · Demo session {p.sessionNumber}</p>
        </div>
        <div className="rounded-lg border border-warning/40 bg-warning/5 px-3 py-2 text-xs"><span className="block text-muted-foreground">Evidence status</span><strong className="text-warning">Product hypotheses · not yet validated with customers</strong></div>
      </div>
    </header>

    <section aria-labelledby="product-decisions-heading">
      <div className="mb-3"><h2 id="product-decisions-heading" className="text-lg font-semibold">Product rationale by workflow step</h2><p className="mt-1 text-xs text-muted-foreground">Select a Deal Room step to see the specific analyst problem, product choice, intended outcome, and trade-off.</p></div>
      <div role="tablist" aria-label="Deal Room steps" className="mb-4 flex flex-wrap gap-2">
        {steps.map((step) => <button key={step.id} role="tab" aria-selected={selected.id === step.id} onClick={() => p.onActiveStepChange(steps.findIndex((item) => item.id === step.id))} className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${selected.id === step.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted"}`}>{step.label}</button>)}
      </div>
      <div className="mb-3 rounded-lg border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">{selected.intro}</div>
      <div className="grid gap-3 lg:grid-cols-2">
        {selected.decisions.map((d) => <article key={d.number + d.title} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><span className="font-mono text-xs text-primary">{d.number}</span><span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{d.area}</span></div>
          <h3 className="mt-2 text-sm font-semibold">{d.title}</h3>
          <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
            <DecisionRow label="Analyst problem" value={d.problem}/><DecisionRow label="Product decision" value={d.decision}/><DecisionRow label="Why this approach" value={d.rationale}/><DecisionRow label="Intended outcome" value={d.outcome}/><DecisionRow label="Trade-off" value={d.tradeoff}/>
          </div>
        </article>)}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">These are proposed product decisions based on the prototype's current behavior—not claims of validated customer needs or measured outcomes.</p>
    </section>

    <section className="rounded-xl border border-border bg-card p-5" aria-labelledby="growth-logic-heading">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="growth-logic-heading" className="text-lg font-semibold">Growth logic</h2><p className="mt-1 text-xs text-muted-foreground">How analyst utility could translate into broader adoption—each step requires separate evidence.</p></div><span className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">Proposed progression</span></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{growthSteps.map((s,i)=><div key={s.title} className="rounded-lg border border-border p-3"><div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted font-mono text-xs">{i+1}</span><strong className="text-sm">{s.title}</strong></div><p className="mt-2 text-xs leading-relaxed">{s.detail}</p><p className="mt-2 border-t border-border pt-2 text-[11px] leading-relaxed text-muted-foreground">{s.evidence}</p></div>)}</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric icon={<Activity className="h-4 w-4"/>} label="Completed demo runs" value={String(p.completedWorkflows)} note="Successful demo workflows; analyst value remains unvalidated."/>
        <Metric icon={<Gauge className="h-4 w-4"/>} label="Sessions with completed work" value={String(sessions)} note="Distinct local session IDs with a completed workflow—not customer retention."/>
        <Metric icon={<Users className="h-4 w-4"/>} label="Configured seats" value={String(p.activeSeats)} note="Seat configuration only; teammate usage unverified."/>
      </div>
      <div className="mt-4 rounded-lg border border-border p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><div className="text-sm font-semibold">Illustrate repeat value</div><p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">Simulate a return to this deal, reopen an existing deliverable, and complete a follow-up workflow. Saved outputs remain available in this browser for this demo project.</p></div>
          {!sessionStarted && <button onClick={startSession} className="rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-muted">Start return session {p.sessionNumber + 1} <ArrowRight className="ml-1 inline h-3 w-3"/></button>}
          {sessionStarted && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">Session {p.sessionNumber} active</span>}
        </div>
        {!sessionStarted && <p className="mt-2 text-xs text-muted-foreground">You can return to this deal without completing another playbook first. Starting a session records a return visit—not completed work; only a successfully completed playbook counts toward the completed-work metric.</p>}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/20 p-3">
            <div className="flex items-center justify-between"><strong className="text-xs">Previous work</strong><span className="text-[10px] text-muted-foreground">Saved to this deal</span></div>
            {p.savedOutputs && Object.entries(p.savedOutputs).flatMap(([id, runs]) => runs.map((run) => ({ id: id as PlaybookId, ...run }))).length > 0 ? <div className="mt-2 space-y-2">
              {Object.entries(p.savedOutputs).flatMap(([id, runs]) => runs.map((run) => ({ id: id as PlaybookId, ...run }))).slice(-4).map((run) => <div key={run.id + run.runNumber} className="rounded-md border border-border bg-card p-2"><div className="flex items-center justify-between gap-2"><span className="text-xs font-medium">{PLAYBOOKS.find((pb) => pb.id === run.id)?.label ?? run.id}</span><span className="text-[10px] text-muted-foreground">Session {run.sessionNumber ?? "—"}</span></div><p className="mt-1 text-[10px] text-muted-foreground">Run {run.runNumber} · {new Date(run.generatedAt).toLocaleString()} · {run.snapshotLabel}</p></div>)}
            </div> : <p className="mt-2 text-xs text-muted-foreground">No saved analysis yet. Complete a playbook in the Deal Room to create the first deal artifact.</p>}
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-3">
            <strong className="text-xs">Return-session workflow</strong>
            <ol className="mt-2 space-y-2 text-xs text-muted-foreground">
              <li>1. {hasSavedOutputs ? "Reopen a saved output from the Deal Room without spending credits on a rerun." : "Run a playbook to create the first saved output for this deal."}</li>
              <li>2. {hasSavedOutputs ? "Choose a different playbook for a follow-up analysis." : "Choose a playbook for the analysis you need."}</li>
              <li>3. Complete it to record successful work in Session {p.sessionNumber}.</li>
            </ol>
            {sessionStarted && <button onClick={p.onReturnToDealRoom} className="mt-3 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:opacity-90">Return to Deal Room <ArrowRight className="ml-1 inline h-3 w-3"/></button>}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-md bg-muted/40 p-3"><div className="text-2xl font-semibold tabular-nums">{sessions}</div><div className="text-[11px] text-muted-foreground">Sessions with completed work</div></div>
          <div className="rounded-md bg-muted/40 p-3"><div className="text-2xl font-semibold tabular-nums">{p.completedWorkflows}</div><div className="text-[11px] text-muted-foreground">Completed workflows</div></div>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">Local illustrative activity only—not customer retention, production persistence, or validated customer value.</p>
        {sessionStarted && <p role="status" className="mt-2 text-xs font-medium text-primary">{hasSavedOutputs ? `Session ${p.sessionNumber} started. Your previous outputs are available above. Return to the Deal Room to reopen one or run a follow-up playbook.` : `Session ${p.sessionNumber} started. No saved outputs exist yet. Return to the Deal Room to run your first playbook for this deal.`}</p>}
      </div>
    </section>

    <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2"><Beaker className="h-4 w-4 text-primary"/><h2 className="text-base font-semibold">Proposed experiment: Contextual credit pricing</h2></div>
        <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-warning">Proposal only · not running · no experiment data</div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Hypothesis: Showing credit cost alongside the expected deliverable improves informed workflow selection and completion.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2"><div className="rounded-md border border-border p-3"><strong className="text-xs">Control</strong><p className="mt-1 text-xs text-muted-foreground">Credit balance only.</p></div><div className="rounded-md border border-primary/30 bg-primary/5 p-3"><strong className="text-xs">Variant</strong><p className="mt-1 text-xs text-muted-foreground">Credit balance plus per-playbook cost beside the expected deliverable.</p></div></div>
        <dl className="mt-3 space-y-2 text-xs"><Readout label="Primary metric" value="Successful workflow completion among eligible users."/><Readout label="Guardrails" value="Abandonment, time to completion, output quality, and user-reported pricing clarity."/><Readout label="Before launch" value="Define eligibility, randomization unit, minimum detectable effect, sample size, duration, and guardrail thresholds."/></dl>
        <p className="mt-3 rounded-md bg-warning/5 p-2 text-[11px] text-warning">This is a proposed experiment. The prototype does not run an A/B test or change the analyst experience.</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5"><h2 className="text-base font-semibold">Measurement & risks</h2><div className="mt-3 space-y-3 text-xs">
        <Readout label="What this prototype shows" value="Local demo runs, simulated sessions, configured seats, simulated sharing and review interactions."/>
        <Readout label="What remains unmeasured" value="Analyst task success, output quality, time saved, repeat customer usage, teammate participation, trust, and willingness to pay."/>
        <Readout label="Instrumentation required" value="Stable user, firm, deal, session, workflow, and artifact IDs; deduplicated successful events; failure and test-run exclusions."/>
        <Readout label="Systems of record" value="Use product telemetry for behavior and authoritative billing, CRM, contract, and procurement records for commercial expansion."/>
        <Readout label="Governance" value="Apply role-appropriate access, retention, auditability, and controls for sensitive institutional data."/>
      </div><div className="mt-4 rounded-md border border-warning/40 bg-warning/5 p-3 text-[11px] text-warning"><ShieldAlert className="mr-1 inline h-3.5 w-3.5"/>Do not infer trust from clicks, adoption from seats, recipient usage from simulated sharing, or expansion from simulated approval.</div></div>
    </section>

    <section className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2"><CircleHelp className="h-4 w-4 text-primary"/><h2 className="text-base font-semibold">PM recommendation</h2></div>
      <p className="mt-3 text-sm leading-relaxed">Validate whether source inspection and saved project outputs improve analyst confidence and workflow continuity. These address consequential moments in the Analyst Experience; contextual credit pricing is a focused follow-on experiment. Before interpreting adoption, instrument successful task completion and repeat use, then validate team participation with distinct-user activity—not configured seats or simulated sharing.</p>
      <p className="mt-3 text-xs text-muted-foreground">Key dependencies: real source-backed outputs, immutable versioned artifacts, freshness indicators, production permissions, and customer evidence. Current prototype state is local and synthetic; no live analytics, integrations, billing, or shared persistence are connected.</p>
    </section>
  </section>;
}

function DecisionRow({label,value}:{label:string;value:string}) { return <div><div className="font-semibold text-foreground">{label}</div><p className="mt-0.5 text-muted-foreground">{value}</p></div>; }
function Metric({icon,label,value,note}:{icon:React.ReactNode;label:string;value:string;note:string}) { return <div className="rounded-lg border border-border bg-background p-3"><div className="flex items-center gap-2 text-xs text-muted-foreground">{icon}{label}</div><div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div><p className="mt-1 text-[11px] text-muted-foreground">{note}</p></div>; }
function Readout({label,value}:{label:string;value:string}) { return <div><dt className="font-semibold">{label}</dt><dd className="mt-0.5 leading-relaxed text-muted-foreground">{value}</dd></div>; }
