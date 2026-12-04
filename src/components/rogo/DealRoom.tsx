import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Check, ChevronRight, Lock, ShieldCheck, X, Plus, FileSpreadsheet, Database, FileText, Loader2, Sparkles } from "lucide-react";
import { GrowthLens } from "./GrowthLens";
import {
  SEATS, PLAYBOOKS, COMPS, COMP_COLS, COMP_LABELS, COMPS_VALUATION_DATE, COMPS_NTM_PERIOD, COMPS_LTM_PERIOD, COMPS_DATA_BASIS, compValue, fmt, mean, median, compCitation,
  VDR, VDR_COLS, VDR_LABELS, vdrCitation, CAPEX, type Seat, type PlaybookId, type Citation, type CompCol,
} from "./data";

const POOL = 100;
const GRACE_BUFFER = 20;
const STEPS = ["Connect Sources", "Run Demo Playbook", "Team Simulation"];

type PlaybookRunRecord = { runNumber: number; generatedAt: string; snapshotLabel: string; sessionNumber?: number };
type SavedOutputs = Record<PlaybookId, PlaybookRunRecord[]>;

function readSavedOutputs(projectId: Seat): SavedOutputs {
  try {
    const raw = localStorage.getItem(`rogo-demo-results:${projectId}`);
    if (raw) return { comps: [], vdr: [], capex: [], ...JSON.parse(raw) };
  } catch { /* Ignore unavailable or malformed local demo storage. */ }
  return { comps: [], vdr: [], capex: [] };
}

type ProjectSimulationState = {
  savedOutputs: SavedOutputs;
  remainingCredits: number;
  totalPoolCredits: number;
  graceCreditsUsed: number;
  poolDepleted: boolean;
  active: PlaybookId | null;
  selectedPlaybook: PlaybookId;
  completedPlaybooks: Set<PlaybookId>;
  usage: Record<PlaybookId, number>;
  cell: string | null;
  locked: Set<string>;
  auditClicks: number;
  overdraft: boolean;
  team: { name: string; role: string; on: boolean }[];
  leveragedFinanceAdded: boolean;
  vpOpened: boolean;
  shares: number;
  completedWorkflows: number;
  stakeholderApproved: boolean;
  sessionNumber: number;
  workflowSessionIds: number[];
};

function emptyProjectState(defaultPlaybook: PlaybookId): ProjectSimulationState {
  return {
    remainingCredits: POOL, totalPoolCredits: POOL, graceCreditsUsed: 0, poolDepleted: false,
    active: null, selectedPlaybook: defaultPlaybook, completedPlaybooks: new Set(), savedOutputs: { comps: [], vdr: [], capex: [] },
    usage: { comps: 0, vdr: 0, capex: 0 }, cell: null, locked: new Set(), auditClicks: 0,
    overdraft: true, team: [], leveragedFinanceAdded: false, vpOpened: false, shares: 1,
    completedWorkflows: 0, stakeholderApproved: false, sessionNumber: 1, workflowSessionIds: [],
  };
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-primary" : "bg-border"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-card shadow-sm transition-all ${on ? "left-4.5" : "left-0.5"}`} />
    </button>
  );
}

function PmNote({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null;
  return (
    <div className="mt-3 rounded-md border border-dashed border-warning/60 bg-warning/5 px-3 py-2 text-xs leading-relaxed text-warning">
      <span className="font-semibold uppercase tracking-wider">Growth hypothesis · </span>{children}
    </div>
  );
}

function downloadDemoCsv(active: PlaybookId | null) {
  if (!active) return;
  const rows: (string | number)[][] = active === "comps"
    ? [["Company","Ticker","EV ($B)","NTM Revenue ($B)","EV / NTM Revenue","NTM EBITDA Margin (%)","LTM Revenue Growth (%)","LTM FCF Margin (%)","Rule of 40 (%)","Valuation Date","NTM Period","LTM Period","Data Classification"], ...COMPS.map((c) => [c.name,c.ticker,c.ev,c.rev,compValue(c,"mult"),c.margin,c.growth,c.fcfMargin,compValue(c,"r40"),COMPS_VALUATION_DATE,COMPS_NTM_PERIOD,COMPS_LTM_PERIOD,"Synthetic illustrative input — not sourced"])]
    : active === "vdr"
      ? [["Document","Change of Control","Portability","Debt Basket","Risk"], ...VDR.map((r) => [r.doc,r.coc,r.port,r.basket,r.risk])]
      : [["Company","FY24 CapEx ($B)","FY25 CapEx ($B)","YoY Change (%)"], ...CAPEX.map((r) => [r.co,r.fy24,r.fy25,((r.fy25/r.fy24-1)*100).toFixed(1)])];
  const csv = rows.map((row) => row.map((value) => JSON.stringify(String(value))).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = "rogo-illustrative-demo-export.csv"; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DealRoom() {
  const [step, setStep] = useState(0);
  const [pm, setPm] = useState(false);
  const [pmStep, setPmStep] = useState(0);
  const [remainingCredits, setRemainingCredits] = useState(POOL);
  const [totalPoolCredits, setTotalPoolCredits] = useState(POOL);
  const [graceCreditsUsed, setGraceCreditsUsed] = useState(0);
  const [poolDepleted, setPoolDepleted] = useState(false);
  const runInFlight = useRef(false);
  const runTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [seat, setSeat] = useState<Seat>("ib");
  const [savedOutputs, setSavedOutputs] = useState<SavedOutputs>(() => readSavedOutputs("ib"));
  const [active, setActive] = useState<PlaybookId | null>(null);
  const [selectedPlaybook, setSelectedPlaybook] = useState<PlaybookId>("comps");
  const [completedPlaybooks, setCompletedPlaybooks] = useState<Set<PlaybookId>>(() => {
    const outputs = readSavedOutputs("ib");
    return new Set((Object.keys(outputs) as PlaybookId[]).filter((id) => outputs[id].length > 0));
  });
  const [running, setRunning] = useState<{ id: PlaybookId; i: number } | null>(null);
  const [usage, setUsage] = useState<Record<PlaybookId, number>>({ comps: 0, vdr: 0, capex: 0 });
  const [cell, setCell] = useState<string | null>(null);
  const [locked, setLocked] = useState<Set<string>>(new Set());
  const [auditClicks, setAuditClicks] = useState(0);
  const [overdraft, setOverdraft] = useState(true);
  const [team, setTeam] = useState<{ name: string; role: string; on: boolean }[]>([]);
  const [groupInviteOpen, setGroupInviteOpen] = useState(false);
  const [leveragedFinanceAdded, setLeveragedFinanceAdded] = useState(false);
  const [vpOpened, setVpOpened] = useState(false);
  const [shares, setShares] = useState(1);
  const [completedWorkflows, setCompletedWorkflows] = useState(0);
  const [stakeholderApproved, setStakeholderApproved] = useState(false);
  const [sessionNumber, setSessionNumber] = useState(1);
  const [workflowSessionIds, setWorkflowSessionIds] = useState<number[]>([]);
  const projectStates = useRef<Partial<Record<Seat, ProjectSimulationState>>>({});

  const seatInfo = SEATS.find((s) => s.id === seat) ?? SEATS[0];
  const activeSeats = 1 + team.filter((t) => t.on).length;
  const vpActive = team.some((t) => t.role === "Vice President" && t.on);
  const hasSuccessfulPlaybookRun = completedPlaybooks.size > 0;
  // The invitation preview must represent the latest successfully generated output,
  // not a playbook that was merely selected and never run.
  const invitationPreview = useMemo(() => {
    if (active === "vdr") return {
      fileName: "Illustrative_VDR_Review.csv",
      playbookLabel: PLAYBOOKS.find((p) => p.id === "vdr")?.label ?? "VDR review",
      subtitle: "Illustrative mock agreement summaries · no source documents",
      headers: ["Document", "Change of Control", "Portability", "Risk"],
      rows: VDR.slice(0, 4).map((r) => [r.doc, r.coc, r.port, r.risk]),
    };
    if (active === "capex") return {
      fileName: "Illustrative_CapEx_Comparison.csv",
      playbookLabel: PLAYBOOKS.find((p) => p.id === "capex")?.label ?? "CapEx comparison",
      subtitle: "Synthetic illustrative inputs · no source filing",
      headers: ["Company", "FY24 CapEx ($B)", "FY25 CapEx ($B)", "YoY Change"],
      rows: CAPEX.map((r) => [r.co, r.fy24.toFixed(2), r.fy25.toFixed(2), `+${((r.fy25 / r.fy24 - 1) * 100).toFixed(1)}%`]),
    };
    if (active === "comps") return {
      fileName: "Illustrative_Comps_Preview.csv",
      playbookLabel: PLAYBOOKS.find((p) => p.id === "comps")?.label ?? "Trading comps",
      subtitle: "Illustrative demo values · no source link",
      headers: ["Ticker", "EV ($B)", "EV / NTM Rev", "NTM EBITDA Margin"],
      rows: COMPS.slice(0, 4).map((c) => [c.ticker, c.ev.toFixed(1), (c.ev / c.rev).toFixed(1) + "x", c.margin.toFixed(1) + "%"]),
    };
    return null;
  }, [active]);

  useEffect(() => () => runTimers.current.forEach(clearTimeout), []);

  function run(id: PlaybookId, rerun = false) {
    const pb = PLAYBOOKS.find((p) => p.id === id);
    if (runInFlight.current || !pb) return;
    if (completedPlaybooks.has(id) && !rerun) { setSelectedPlaybook(id); setActive(id); setCell(null); return; }
    const graceNeeded = Math.max(0, pb.credits - remainingCredits);
    if (graceNeeded > 0 && (!overdraft || graceCreditsUsed + graceNeeded > GRACE_BUFFER)) {
      setPoolDepleted(true);
      setDrawer(true);
      return;
    }
    runInFlight.current = true;
    setPoolDepleted(false);
    setRemainingCredits((n) => Math.max(0, n - pb.credits));
    setGraceCreditsUsed((n) => n + graceNeeded);
    setUsage((u) => ({ ...u, [id]: u[id] + pb.credits }));
    setSelectedPlaybook(id);
    setCell(id === "comps" ? "c:3:mult" : null);
    setRunning({ id, i: 0 });
    runTimers.current = [1, 2, 3].map((i) => setTimeout(() => setRunning({ id, i }), i * 200));
    runTimers.current.push(setTimeout(() => {
      runInFlight.current = false;
      setRunning(null);
      setActive(id);
      const record: PlaybookRunRecord = { runNumber: (savedOutputs[id]?.length ?? 0) + 1, generatedAt: new Date().toISOString(), snapshotLabel: "Synthetic demo dataset · version 1", sessionNumber };
      const nextOutputs: SavedOutputs = { ...savedOutputs, [id]: [...(savedOutputs[id] ?? []), record] };
      setSavedOutputs(nextOutputs);
      try { localStorage.setItem(`rogo-demo-results:${seat}`, JSON.stringify(nextOutputs)); } catch { /* Results remain available in this project session if storage is unavailable. */ }
      setCompletedPlaybooks((done) => new Set(done).add(id));
      setCompletedWorkflows((n) => n + 1);
      setWorkflowSessionIds((ids) => [...ids, sessionNumber]);
      toast.success(graceNeeded > 0 ? `${pb.credits} credits used · ${graceNeeded} from grace buffer` : `${pb.credits} credits deducted from project pool`);
    }, 650));
  }

  function topUp() {
    setRemainingCredits((n) => n + 100);
    setTotalPoolCredits((n) => n + 100);
    setPoolDepleted(false);
    toast.success("Demo simulation: +100 non-purchasable credits added locally; no billing or payment occurred.");
  }

  function pickCell(key: string) {
    setCell(key);
    setAuditClicks((n) => n + 1);
  }

  const citation: Citation | null = useMemo(() => {
    if (!cell) return null;
    const [kind, a, b] = cell.split(":");
    if (kind === "c") { const c = COMPS[Number(a)]; return c ? compCitation(c, b as CompCol) : null; }
    if (kind === "v") { const r = VDR[Number(a)]; return r ? vdrCitation(r, b as (typeof VDR_COLS)[number]) : null; }
    if (kind === "x") { const r = CAPEX[Number(a)]; return r ? { source: "Illustrative demo dataset — source filing not attached", highlight: b === "a" ? `${r.fy24.toFixed(2)}B` : b === "b" ? `${r.fy25.toFixed(2)}B` : `${((r.fy25 / r.fy24 - 1) * 100).toFixed(1)}%`, excerpt: "Synthetic demo values only. No filing excerpt, AI attribution, or audited CapEx classification is attached. Do not use for investment or diligence decisions.", formula: `Illustrative change = (${r.fy25.toFixed(2)}B ÷ ${r.fy24.toFixed(2)}B) − 1 = ${((r.fy25 / r.fy24 - 1) * 100).toFixed(1)}% (inputs unverified)` } : null; }
    return null;
  }, [cell]);

  function selectSeat(nextSeat: Seat) {
    if (nextSeat === seat || running) return;

    projectStates.current[seat] = {
      remainingCredits, totalPoolCredits, graceCreditsUsed, poolDepleted, active, selectedPlaybook,
      completedPlaybooks: new Set(completedPlaybooks), savedOutputs: { ...savedOutputs }, usage: { ...usage }, cell,
      locked: new Set(locked), auditClicks, overdraft, team: team.map((member) => ({ ...member })),
      leveragedFinanceAdded, vpOpened, shares, completedWorkflows, stakeholderApproved,
      sessionNumber, workflowSessionIds: [...workflowSessionIds],
    };

    const next = projectStates.current[nextSeat] ?? (() => {
      const outputs = readSavedOutputs(nextSeat);
      return { ...emptyProjectState(SEATS.find((item) => item.id === nextSeat)?.playbook ?? SEATS[0].playbook), savedOutputs: outputs, completedPlaybooks: new Set((Object.keys(outputs) as PlaybookId[]).filter((id) => outputs[id].length > 0)) };
    })();
    projectStates.current[nextSeat] = next;

    setSeat(nextSeat);
    setRemainingCredits(next.remainingCredits);
    setTotalPoolCredits(next.totalPoolCredits);
    setGraceCreditsUsed(next.graceCreditsUsed);
    setPoolDepleted(next.poolDepleted);
    setActive(next.active);
    setSelectedPlaybook(next.selectedPlaybook);
    setCompletedPlaybooks(new Set(next.completedPlaybooks));
    const nextOutputs = next.savedOutputs ?? readSavedOutputs(nextSeat);
    setSavedOutputs(nextOutputs);
    setCompletedPlaybooks(new Set((Object.keys(nextOutputs) as PlaybookId[]).filter((id) => nextOutputs[id].length > 0)));
    setRunning(null);
    setUsage({ ...next.usage });
    setCell(next.cell);
    setLocked(new Set(next.locked));
    setAuditClicks(next.auditClicks);
    setOverdraft(next.overdraft);
    setTeam(next.team.map((member) => ({ ...member })));
    setGroupInviteOpen(false);
    setLeveragedFinanceAdded(next.leveragedFinanceAdded);
    setVpOpened(next.vpOpened);
    setShares(next.shares);
    setCompletedWorkflows(next.completedWorkflows);
    setStakeholderApproved(next.stakeholderApproved);
    setSessionNumber(next.sessionNumber);
    setWorkflowSessionIds([...next.workflowSessionIds]);
    setDrawer(false);
  }

  const go = (s: number) => {
    setStep(s);
    if (s === 1 && !active) setSelectedPlaybook(seatInfo.playbook);
  };

  function resetDemo() {
    runTimers.current.forEach(clearTimeout); runTimers.current = []; runInFlight.current = false;
    setStep(0); setPm(false); setRemainingCredits(POOL); setTotalPoolCredits(POOL); setGraceCreditsUsed(0); setPoolDepleted(false);
    setDrawer(false); setSeat("ib"); setActive(null); setSelectedPlaybook("comps"); setCompletedPlaybooks(new Set()); setRunning(null);
    setUsage({ comps: 0, vdr: 0, capex: 0 }); setSavedOutputs({ comps: [], vdr: [], capex: [] });
    (["ib", "pe", "hf"] as Seat[]).forEach((projectId) => { try { localStorage.removeItem(`rogo-demo-results:${projectId}`); } catch { /* Ignore unavailable local storage. */ } });
    setCell(null); setLocked(new Set()); setAuditClicks(0); setOverdraft(true);
    projectStates.current = {};
    setTeam([]); setGroupInviteOpen(false); setLeveragedFinanceAdded(false); setVpOpened(false); setShares(1); setCompletedWorkflows(0); setStakeholderApproved(false); setSessionNumber(1); setWorkflowSessionIds([]);
  }

  function verifyCell() {
    if (!cell || locked.has(cell)) return;
    setLocked((s) => new Set(s).add(cell));
    setAuditClicks((n) => n + 1);
    toast.success("Cell verified & locked for MD review");
  }

  if (!seatInfo) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 xl:gap-6">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold tracking-[0.3em] text-primary">ROGO</span>
            <Button variant="ghost" size="sm" onClick={resetDemo}>Reset demo</Button>
            <span className="hidden whitespace-nowrap rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground 2xl:inline">Deal Room Accelerator • Growth Prototype</span>
          </div>
          <nav className="order-last mx-auto flex w-full min-w-0 items-center justify-between gap-0 sm:order-none sm:w-auto sm:justify-center sm:gap-1" aria-label="Progress">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center">
                <button onClick={() => pm ? setPmStep(i) : go(i)} className={`flex items-center gap-1 whitespace-nowrap rounded-md px-1 py-1.5 text-[10px] font-medium transition-colors sm:gap-2 sm:px-2.5 sm:text-xs ${(pm ? pmStep : step) === i ? "bg-primary text-primary-foreground" : i < (pm ? pmStep : step) ? "text-success hover:bg-muted" : "text-muted-foreground hover:bg-muted"}`}>
                  <span className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] ${(pm ? pmStep : step) === i ? "bg-primary-foreground/15" : "border border-current"}`}>{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>
                  {s}
                </button>
                {i < 2 && <ChevronRight className="h-3.5 w-3.5 text-border" />}
              </div>
            ))}
          </nav>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Button variant="ghost" onClick={() => setDrawer(true)} className={`h-auto whitespace-normal rounded-full border px-3 py-1.5 font-mono text-xs transition-colors hover:bg-muted ${graceCreditsUsed > 0 ? "border-grace text-grace" : remainingCredits < 10 ? "border-warning text-warning" : "border-border"}`}>
              <span>Project Pool: <span className="font-semibold">{remainingCredits}</span> / {totalPoolCredits}{graceCreditsUsed > 0 ? ` (+${graceCreditsUsed} Grace Buffer Used)` : " Credits Remaining"}</span>
            </Button>
            <div className="flex items-center gap-2 whitespace-nowrap text-xs">
              <span className={pm ? "text-muted-foreground" : "font-medium"}>Analyst Experience</span>
              <Toggle on={pm} onChange={setPm} label="PM Growth Lens" />
              <span className={pm ? "font-medium text-warning" : "text-muted-foreground"}>PM Growth Lens</span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {pm ? <GrowthLens activeStepIndex={pmStep} onActiveStepChange={setPmStep} project={seatInfo.project} persona={seatInfo.title} activePlaybook={active} completedWorkflows={completedWorkflows} workflowSessionIds={workflowSessionIds} sessionNumber={sessionNumber} savedOutputs={savedOutputs} onStartNextSession={() => { setSessionNumber((n) => n + 1); setActive(null); setSelectedPlaybook(seatInfo.playbook); }} onReturnToDealRoom={() => { setPm(false); setStep(1); setPmStep(1); }} activeSeats={activeSeats} shares={shares} auditClicks={auditClicks} stakeholderApproved={stakeholderApproved} usage={usage} remainingCredits={remainingCredits} totalCredits={totalPoolCredits} /> : <>
        <div role="alert" className="mb-6 rounded-md border border-warning/50 bg-warning/10 px-4 py-3 text-xs leading-relaxed text-foreground"><strong>Illustrative prototype only.</strong> All financial figures, company metrics, contract summaries, credit balances, and user activity are simulated. No source filings, executed agreements, live market data, connected services, billing, access controls, or compliance controls are implemented. Do not rely on outputs for investment, legal, credit, accounting, or client decisions; never enter MNPI or confidential information.</div>
        {step === 0 && (
          <section className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-semibold tracking-tight">Configure your deal workspace</h1>
            <p className="mt-1 text-sm text-muted-foreground">Select a role to preview a tailored workflow in a simulated environment. Production data access requires firm approval.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {SEATS.map((s) => (
                <button key={s.id} onClick={() => selectSeat(s.id)} disabled={!!running} className={`rounded-lg border bg-card p-5 text-left transition-all hover:shadow-md ${seat === s.id ? "border-primary ring-1 ring-primary" : "border-border"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{s.title}</span>
                    {seat === s.id && <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span>}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Focus: {s.focus}</p>
                  <p className="mt-4 border-t border-border pt-3 font-mono text-xs text-primary">Preloads “{s.project}”</p>
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-md border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
              <span className="font-semibold text-primary">{seatInfo.project}</span>
              <span className="text-muted-foreground"> — {seatInfo.banner} · Recommended playbook: </span>
              <span className="font-medium">{PLAYBOOKS.find((p) => p.id === seatInfo.playbook)?.label}</span>
            </div>
            <PmNote show={pm}>Role-based starting points may reduce time to first useful workflow. This is a product hypothesis; no retention cohort data is connected to this prototype.</PmNote>

            <section aria-labelledby="workspace-capabilities-heading" className="mt-8 overflow-hidden rounded-lg border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <h2 id="workspace-capabilities-heading" className="text-sm font-semibold">Deal workspace capabilities</h2>
                  <p className="mt-1 text-xs text-muted-foreground">Illustrative data · No live integrations</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">Demo environment</span>
              </div>
              <div className="grid gap-3 p-4 md:grid-cols-3">
                {[
                  { icon: Database, name: "Virtual Data Room", badge: "Demo workspace", description: "Explore illustrative deal documents and diligence materials." },
                  { icon: FileText, name: "SEC Filing Research", badge: "Demo workflow", description: "Preview filing-research workflows using synthetic examples. No live EDGAR retrieval." },
                  { icon: FileSpreadsheet, name: "Spreadsheet Export", badge: "CSV preview", description: "Export illustrative outputs as CSV. No live Excel integration or formula synchronization." },
                ].map((capability) => (
                  <article key={capability.name} className="flex min-w-0 flex-col rounded-md border border-border bg-background/60 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <capability.icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
                      <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{capability.badge}</span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{capability.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{capability.description}</p>
                  </article>
                ))}
              </div>
              <div className="flex items-center gap-2 border-t border-border bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                All data is synthetic. No external services or live financial data are connected.
              </div>
            </section>
            <PmNote show={pm}>A synthetic sandbox can demonstrate workflow value before provisioning. It does not establish production security, data access, or connector readiness.</PmNote>
            <div className="mt-6 flex justify-end">
              <button onClick={() => go(1)} className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">Launch Deal Workspace →</button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="animate-in fade-in duration-300">
            <div className="flex items-baseline justify-between">
              <h1 className="text-2xl font-semibold tracking-tight">{seatInfo.project}</h1>
              <span className="font-mono text-xs text-muted-foreground">Workspace · {seatInfo.title}</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {PLAYBOOKS.slice(0, 2).map((p, i) => (
                <button key={p.id} onClick={() => { setSelectedPlaybook(p.id); if (completedPlaybooks.has(p.id)) { setActive(p.id); setCell(null); } }} disabled={!!running} aria-pressed={selectedPlaybook === p.id} className={`flex items-start justify-between gap-4 rounded-lg border bg-card p-4 text-left transition-all hover:shadow-md disabled:opacity-70 ${selectedPlaybook === p.id ? "border-primary ring-1 ring-primary" : "border-border"}`}>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">AGENT PLAYBOOK {i === 0 ? "A" : "B"}{seatInfo.playbook === p.id && " · Recommended"}{completedPlaybooks.has(p.id) && " · Completed"}</div>
                    <div className="mt-1 text-sm font-medium">{p.label}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{completedPlaybooks.has(p.id) ? "Previously generated output available" : "Select, then run to generate output"}</div>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-xs">{p.credits} cr</span>
                </button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{completedPlaybooks.has(selectedPlaybook) ? "Showing the saved illustrative output. Re-running will create a fresh demo execution." : "Selection does not use credits. Credits are deducted only when you run a playbook."}</span>
              <Button size="sm" disabled={!!running} onClick={() => run(selectedPlaybook, completedPlaybooks.has(selectedPlaybook))}>
                <Sparkles className="h-3.5 w-3.5" />{completedPlaybooks.has(selectedPlaybook) ? "Re-run with latest data" : "Run selected playbook"} · {PLAYBOOKS.find((p) => p.id === selectedPlaybook)?.credits} cr
              </Button>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-primary" />
              <input readOnly value={PLAYBOOKS.find((p) => p.id === "capex")?.label ?? ""} className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" aria-label="Custom prompt" />
              <span className="font-mono text-xs text-muted-foreground">{PLAYBOOKS.find((p) => p.id === "capex")?.credits ?? 0} cr</span>
              <Button onClick={() => run("capex", completedPlaybooks.has("capex"))} disabled={!!running} size="sm" className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70">{completedPlaybooks.has("capex") ? "Re-run with latest data" : "Run"}</Button>
            </div>
            <PmNote show={pm}>Visible per-playbook credit pricing anchors value to deliverables (a comps strip, an audit) rather than tokens — banker-legible units that justify pooled deal-team budgets.</PmNote>

            {running && (
              <div className="mt-4 rounded-lg border border-border bg-card p-4 font-mono text-xs">
                {PLAYBOOKS.find((p) => p.id === running.id)?.trace.map((t, i) => (
                  <div key={t} className={`flex items-center gap-2 py-0.5 ${i < running.i ? "text-success" : i === running.i ? "text-foreground" : "text-muted-foreground/50"}`}>
                    {i < running.i ? <Check className="h-3 w-3" /> : i === running.i ? <Loader2 className="h-3 w-3 animate-spin" /> : <span className="w-3" />}{t}
                  </div>
                ))}
              </div>
            )}

            <section aria-labelledby="saved-results-heading" className="mt-5 rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><h2 id="saved-results-heading" className="text-sm font-semibold">Project Analysis · Current Results</h2><p className="mt-1 text-xs text-muted-foreground">Saved to this project · opening a result does not use credits</p></div>
                <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">{(Object.values(savedOutputs) as PlaybookRunRecord[][]).filter((runs) => runs.length > 0).length} saved outputs</span>
              </div>
              {(Object.keys(savedOutputs) as PlaybookId[]).some((id) => savedOutputs[id].length > 0) ? (
                <div className="mt-3 grid gap-2 md:grid-cols-3">
                  {(Object.keys(savedOutputs) as PlaybookId[]).filter((id) => savedOutputs[id].length > 0).map((id) => {
                    const playbook = PLAYBOOKS.find((item) => item.id === id)!;
                    const history = savedOutputs[id];
                    const latest = history[history.length - 1];
                    return <article key={id} className={`rounded-md border p-3 ${active === id ? "border-primary bg-primary/5" : "border-border"}`}>
                      <div className="text-sm font-medium">{playbook.label}</div>
                      <div className="mt-1 text-[11px] text-muted-foreground">Last run · {new Date(latest.generatedAt).toLocaleString()} · {playbook.credits} credits</div>
                      <div className="mt-2 flex items-center justify-between gap-2"><span className="text-[11px] font-medium text-success">Latest result saved</span><span className="text-[10px] text-muted-foreground">{history.length} run{history.length === 1 ? "" : "s"}</span></div>
                      <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => { setSelectedPlaybook(id); setActive(id); setCell(null); }}>Open saved output · No credits</Button>
                      {history.length > 1 && <details className="mt-2 text-xs"><summary className="cursor-pointer text-muted-foreground">Run History ({history.length})</summary><ol className="mt-2 space-y-1">{history.map((record) => <li key={record.runNumber} className="rounded bg-muted/50 px-2 py-1">Run {record.runNumber} · {new Date(record.generatedAt).toLocaleString()}<div className="text-[10px] text-muted-foreground">{record.snapshotLabel}</div></li>)}</ol></details>}
                    </article>;
                  })}
                </div>
              ) : <p className="mt-3 rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">No saved outputs yet. Run a playbook to create the first project artifact.</p>}
            </section>

            <div className="mt-5 grid gap-5 lg:grid-cols-[65fr_35fr]">
              <div className="overflow-x-auto rounded-lg border border-border bg-card">
                {!active && !running && <div className="p-12 text-center text-sm text-muted-foreground">Select a playbook above to preview an illustrative output with explicit provenance warnings.</div>}
                {active === "comps" && (
                  <div className="min-w-[760px]">
                    <div className="grid gap-2 border-b border-border bg-muted/30 p-3 text-xs sm:grid-cols-3">
                      <div><div className="font-semibold text-foreground">Valuation snapshot</div><div className="mt-0.5 text-muted-foreground">{COMPS_VALUATION_DATE} · synthetic spot inputs</div></div>
                      <div><div className="font-semibold text-foreground">Forward estimate window</div><div className="mt-0.5 text-muted-foreground">{COMPS_NTM_PERIOD} · illustrative NTM</div></div>
                      <div><div className="font-semibold text-foreground">Operating metric period</div><div className="mt-0.5 text-muted-foreground">{COMPS_LTM_PERIOD}</div></div>
                    </div>
                    <div className="border-b border-warning/40 bg-warning/10 px-3 py-2 text-[11px] leading-relaxed text-foreground"><strong>Source classification:</strong> {COMPS_DATA_BASIS}. EV is a synthetic spot valuation; NTM revenue and EBITDA margin are forward estimate-style inputs; revenue growth and FCF margin are LTM operating inputs. Mean and median are calculated across the six synthetic companies.</div>
                  <table className="w-full min-w-[760px] text-sm">
                    <thead><tr className="border-b border-border bg-muted/50 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2.5 font-semibold">Company</th>
                      {COMP_COLS.map((c) => <th key={c} className="px-3 py-2.5 text-right font-semibold">{COMP_LABELS[c]}</th>)}
                    </tr></thead>
                    <tbody>
                      {COMPS.map((c, r) => (
                        <tr key={c.ticker} className="border-b border-border">
                          <td className="px-3 py-2.5 font-medium">{c.name} <span className="font-mono text-xs text-muted-foreground">({c.ticker})</span></td>
                          {COMP_COLS.map((col) => <DataCell key={col} k={`c:${r}:${col}`} sel={cell} locked={locked} onPick={pickCell} right>{fmt(col, compValue(c, col))}</DataCell>)}
                        </tr>
                      ))}
                      {(["Mean", "Median"] as const).map((lbl) => (
                        <tr key={lbl} className="border-b border-border bg-muted/40 font-semibold last:border-0">
                          <td className="px-3 py-2.5">{lbl}</td>
                          {COMP_COLS.map((col) => { const xs = COMPS.map((c) => compValue(c, col)); return <td key={col} className="px-3 py-2.5 text-right font-mono tabular-nums">{fmt(col, lbl === "Mean" ? mean(xs) : median(xs))}</td>; })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                )}
                {active === "vdr" && (
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-border bg-muted/50 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2.5 font-semibold">Document</th>
                      {VDR_COLS.map((c) => <th key={c} className="px-3 py-2.5 font-semibold">{VDR_LABELS[c]}</th>)}
                    </tr></thead>
                    <tbody>
                      {VDR.map((d, r) => (
                        <tr key={d.doc} className="border-b border-border last:border-0">
                          <td className="px-3 py-2.5 font-medium">{d.doc}</td>
                          {VDR_COLS.map((col) => (
                            <DataCell key={col} k={`v:${r}:${col}`} sel={cell} locked={locked} onPick={pickCell}>
                              {col === "risk" ? <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${d.risk === "High" ? "bg-destructive/10 text-destructive" : d.risk === "Standard" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>{d.risk}</span> : <span className="text-xs">{d[col]}</span>}
                            </DataCell>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {active === "capex" && (
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-border bg-muted/50 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                      <th className="px-3 py-2.5">Company</th><th className="px-3 py-2.5 text-right">FY24 CapEx Input ($B)</th><th className="px-3 py-2.5 text-right">FY25 CapEx Input ($B)</th><th className="px-3 py-2.5 text-right">YoY Δ</th>
                    </tr></thead>
                    <tbody>{CAPEX.map((x, r) => (
                      <tr key={x.co} className="border-b border-border last:border-0">
                        <td className="px-3 py-2.5 font-medium">{x.co}</td>
                        <DataCell k={`x:${r}:a`} sel={cell} locked={locked} onPick={pickCell} right>${x.fy24.toFixed(2)}</DataCell>
                        <DataCell k={`x:${r}:b`} sel={cell} locked={locked} onPick={pickCell} right>${x.fy25.toFixed(2)}</DataCell>
                        <DataCell k={`x:${r}:c`} sel={cell} locked={locked} onPick={pickCell} right>+{((x.fy25 / x.fy24 - 1) * 100).toFixed(1)}%</DataCell>
                      </tr>))}</tbody>
                  </table>
                )}
              </div>

              <aside className="rounded-lg border border-border bg-card p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Demo Data Inspector</div>
                {!citation ? (
                  <p className="mt-6 text-sm text-muted-foreground">Select a cell to inspect illustrative inputs, provenance warnings, and calculations. No source filing or executed agreement is connected.</p>
                ) : (
                  <div className="mt-3 space-y-4 animate-in fade-in duration-200">
                    <div className="font-mono text-xs leading-relaxed text-primary">{citation.source}</div>
                    {citation.classification && <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs"><div className="font-semibold text-foreground">Input classification</div><div className="mt-0.5 text-muted-foreground">{citation.classification}</div></div>}
                    {citation.period && <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-xs"><div className="font-semibold text-foreground">Period / valuation date</div><div className="mt-0.5 text-muted-foreground">{citation.period}</div></div>}
                    <blockquote className="border-l-2 border-success bg-muted/50 px-3 py-2 text-xs leading-relaxed">
                      {highlight(citation.excerpt, citation.highlight)}
                    </blockquote>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Illustrative calculation details</div>
                      <div className="mt-1 whitespace-pre-line rounded bg-muted px-3 py-2 font-mono text-xs">{citation.formula}</div>
                    </div>
                    <Button onClick={verifyCell} disabled={!cell || locked.has(cell)}
                      className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:bg-success">
                      {cell && locked.has(cell) ? <><Lock className="h-4 w-4" />Reviewed in Demo</> : <><Check className="h-4 w-4" />Mark Reviewed (Local Demo)</>}
                    </Button>
                    <div className="font-mono text-[11px] text-muted-foreground">{locked.size} cell{locked.size === 1 ? "" : "s"} marked reviewed locally · {auditClicks} review interactions this deal</div>
                  </div>
                )}
                <PmNote show={pm}>Audit interactions are local demo events only. No conversion correlation is established. Validate hypotheses with instrumented cohorts before making causal claims.</PmNote>
              </aside>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-3">
              <span className="text-xs text-muted-foreground">Static CSV preview only; no live workbook, formula sync, or sharing integration is connected. Comps export includes synthetic input labels and illustrative periods.</span>
              <div className="flex flex-col items-end gap-2">
                <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => { downloadDemoCsv(active); toast.success("Illustrative CSV downloaded. Values are unverified demo data."); }} disabled={!active}>Download CSV</Button><Button onClick={() => go(2)} disabled={!hasSuccessfulPlaybookRun || !!running} className="h-auto whitespace-normal rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">Continue to team simulation →</Button></div>
                {!hasSuccessfulPlaybookRun && <span className="text-xs text-muted-foreground" role="status">Run at least one playbook to generate deal insights before continuing to team simulation.</span>}
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-semibold tracking-tight">Preview simulated team adoption</h1>
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Team Adoption Simulation</span>
                  <span className="font-mono text-xs text-success">Simulated active seats: {activeSeats} / 5</span>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-success transition-all" style={{ width: `${(activeSeats / 5) * 100}%` }} /></div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"><span>You <span className="text-muted-foreground">— {seatInfo.title}</span></span><span className="font-mono text-xs text-muted-foreground">Owner</span></div>
                  {team.map((t, i) => (
                    <div key={i} className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
                      <span>{t.name}<span className="text-muted-foreground">, {t.role}</span></span>
                      <div className="flex items-center gap-2">
                        <Toggle on={t.on} onChange={(v) => { if (t.role === "Vice President" && !v) { setStakeholderApproved(false); setVpOpened(false); } setTeam((ts) => ts.map((x, j) => (j === i ? { ...x, on: v } : x))); }} label={t.name} />
                        <button aria-label="Remove" onClick={() => { if (t.role === "Vice President") { setStakeholderApproved(false); setVpOpened(false); } setTeam((ts) => ts.filter((_, j) => j !== i)); }}><X className="h-4 w-4 text-muted-foreground" /></button>
                      </div>
                    </div>
                  ))}
                  {leveragedFinanceAdded && <div className="flex items-center justify-between rounded-md border border-success/40 bg-success/5 px-3 py-2 text-sm" role="status"><span><span className="font-medium">Leveraged Finance Group</span><span className="text-muted-foreground"> — Read &amp; Audit View</span></span><span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">Simulated access</span></div>}
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {[
                    { r: "Managing Director", d: "Read & Audit View — 0 Credits", n: "Elena Kowalski, MD — Software M&A" },
                    { r: "Vice President", d: "Review & Comment — Shared Pool", n: "Priya Raman, VP — Leveraged Finance" },
                    { r: "Deal Associate", d: "Full Agent Access — Shared Pool", n: "Daniel Okafor, Associate — TMT" },
                    { r: "2nd Analyst", d: "Co-Modeler — Shared Pool", n: "Sophie Lin, Analyst — TMT" },
                  ].map((o) => (
                    <button key={o.r} disabled={team.length >= 4 || team.some((t) => t.role === o.r)} onClick={() => { setTeam((ts) => ts.some((t) => t.role === o.r) ? ts : [...ts, { name: o.n.split(",")[0] ?? o.n, role: o.r, on: true }]); }}
                      className="rounded-md border border-dashed border-border p-3 text-left text-xs hover:border-primary hover:bg-primary/5 disabled:opacity-50">
                      <div className="flex items-center gap-1 font-semibold"><Plus className="h-3 w-3" />Add Seat · {o.r}</div>
                      <div className="mt-0.5 text-muted-foreground">{o.d}</div>
                    </button>
                  ))}
                </div>
                <Button variant="ghost" aria-expanded={groupInviteOpen} onClick={() => setGroupInviteOpen((open) => !open)} disabled={leveragedFinanceAdded}
                  className="mt-4 h-auto w-full justify-start whitespace-normal border border-dashed border-border px-3 py-2 text-left text-xs disabled:opacity-60">
                  {leveragedFinanceAdded ? <Check className="h-3.5 w-3.5 shrink-0 text-success" /> : <Plus className="h-3.5 w-3.5 shrink-0" />}
                  {leveragedFinanceAdded ? "Leveraged Finance Group added · Simulated" : "Loop in Leveraged Finance Group (Cross-Team Diligence)"}
                </Button>
                {groupInviteOpen && !leveragedFinanceAdded && <div className="mt-2 rounded-md border border-border bg-muted/30 p-3" role="dialog" aria-label="Simulate group access">
                  <div className="text-sm font-semibold">Invite Leveraged Finance to {seatInfo.project}?</div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs"><span className="font-medium">Leveraged Finance Group</span><span className="text-muted-foreground">Read &amp; Audit View</span></div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Simulated interaction only. This adds a demo group to the team view and adoption model; no invitation is sent and no real permissions or workspace access are created.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => { setLeveragedFinanceAdded(true); setShares(2); setGroupInviteOpen(false); toast.success("Leveraged Finance group access simulated locally. No invitation or permissions were created."); }}>Simulate group access</Button>
                    <Button size="sm" variant="outline" onClick={() => setGroupInviteOpen(false)}>Cancel</Button>
                  </div>
                </div>}
                <PmNote show={pm}>Hypothesis: read-only stakeholder access may reduce collaboration friction, while active seats may drive shared compute usage. Pricing and procurement behavior are not validated in this prototype.</PmNote>
              </div>

              <div className="rounded-lg border border-border bg-card p-5">
                <div className="font-semibold">Simulated Team Invitation Preview</div>
                {invitationPreview ? (
                  <>
                    <p className="mt-1 text-xs text-muted-foreground">Reflects the latest successfully generated output: {invitationPreview.playbookLabel}. A selection without execution does not change this preview.</p>
                    <div className="mt-4 overflow-hidden rounded-md border border-border font-mono text-xs">
                      <div className="flex items-center gap-2 border-b border-border bg-primary px-3 py-1.5 text-primary-foreground"><FileSpreadsheet className="h-3.5 w-3.5" />{invitationPreview.fileName}</div>
                      <div className="border-b border-border bg-muted px-3 py-1 text-muted-foreground">{invitationPreview.subtitle}</div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead><tr className="bg-muted text-muted-foreground">{invitationPreview.headers.map((header) => <th key={header} className="border border-border px-2 py-1 text-left font-medium">{header}</th>)}</tr></thead>
                          <tbody>{invitationPreview.rows.map((row, i) => (
                            <tr key={i}>{row.map((value, j) => <td key={j} className="border border-border px-2 py-1">{value}</td>)}</tr>
                          ))}</tbody>
                        </table>
                      </div>
                      <div className="border-t border-border bg-card p-3 font-sans">
                        <div className="text-xs font-medium">Illustrative output preview for the selected deal team</div>
                        <div className="mt-2 rounded border border-primary/30 bg-primary/5 px-3 py-2 text-xs">Simulated invite preview only: <span className="font-semibold">Join “{seatInfo.project}”</span>. This preview contains the latest generated demo output; no real invitation or permissions are created.</div>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">Run a playbook in Step 2 to generate an illustrative output for this preview.</p>
                )}
                <Button disabled={!vpActive || vpOpened} onClick={() => { setVpOpened(true); setStakeholderApproved(true); toast.success("Simulated VP review recorded locally. No real user was invited and no external approval occurred."); }}
                  className="mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50">
                  {vpOpened ? "VP review simulated ✓" : "Simulate VP Review & Approval"}
                </Button>
                {!vpActive && <p className="mt-2 text-center text-xs text-muted-foreground">Add and enable a Vice President seat in Team Adoption Simulation to make this action available.</p>}
                {vpActive && !vpOpened && <p className="mt-2 text-center text-xs text-muted-foreground">Simulated review only — no real approval is requested or recorded.</p>}
                <button onClick={() => setDrawer(true)} className="mt-2 w-full rounded-md border border-border px-4 py-2 text-sm hover:bg-muted">View Pricing & Expansion Triggers</button>
                <PmNote show={pm}>Hypothesis only: a secure workbook share could introduce colleagues to a deal workflow. This prototype does not create or sync an XLSX file, send invitations, or provide SSO.</PmNote>
              </div>
            </div>
          </section>
        )}
        </>}
      </main>

      <footer className="mx-auto mt-8 max-w-[1400px] border-t border-border px-6 py-5 text-[11px] text-muted-foreground">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>Independent candidate-created prototype by Naina Shankar • Not affiliated with or endorsed by Rogo</span>
          <span className="text-[10px]">Illustrative workflows • Local credit simulation • Growth hypotheses</span>
        </div>
      </footer>

      {drawer && <Drawer remainingCredits={remainingCredits} totalPoolCredits={totalPoolCredits} graceCreditsUsed={graceCreditsUsed} poolDepleted={poolDepleted} usage={usage} overdraft={overdraft} setOverdraft={setOverdraft} topUp={topUp}
        seats={activeSeats} clicks={auditClicks} shares={shares} completedWorkflows={completedWorkflows} stakeholderApproved={stakeholderApproved} onClose={() => setDrawer(false)} />}
    </div>
  );
}

function highlight(text: string, h: string) {
  const i = text.indexOf(h);
  if (!h || i < 0) return text;
  return <>{text.slice(0, i)}<mark className="rounded-sm bg-success/20 px-0.5 font-semibold text-foreground">{h}</mark>{text.slice(i + h.length)}</>;
}

function DataCell({ k, sel, locked, onPick, right, children }: { k: string; sel: string | null; locked: Set<string>; onPick: (k: string) => void; right?: boolean; children: React.ReactNode }) {
  const on = sel === k;
  return (
    <td tabIndex={0} aria-label="Inspect source value" onClick={() => onPick(k)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onPick(k); } }} className={`relative cursor-pointer px-3 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${right ? "text-right font-mono tabular-nums" : ""} ${on ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
      {children}
      {locked.has(k) ? <Lock className={`absolute right-0.5 top-0.5 h-2.5 w-2.5 ${on ? "" : "text-success"}`} /> : <span className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${on ? "bg-primary-foreground" : "bg-success"}`} />}
    </td>
  );
}

function Drawer({ remainingCredits, totalPoolCredits, graceCreditsUsed, poolDepleted, usage, overdraft, setOverdraft, topUp, seats, clicks, shares, completedWorkflows, stakeholderApproved, onClose }: {
  remainingCredits: number; totalPoolCredits: number; graceCreditsUsed: number; poolDepleted: boolean; usage: Record<PlaybookId, number>; overdraft: boolean; setOverdraft: (v: boolean) => void; topUp: () => void; seats: number; clicks: number; shares: number; completedWorkflows: number; stakeholderApproved: boolean; onClose: () => void;
}) {
  const parts = [
    { l: "Illustrative multi-document review simulation", v: usage.vdr, c: "bg-primary", r: `${PLAYBOOKS.find((p) => p.id === "vdr")?.credits ?? 40} cr` },
    { l: "Illustrative trading-comps simulation", v: usage.comps, c: "bg-success", r: `${PLAYBOOKS.find((p) => p.id === "comps")?.credits ?? 25} cr` },
    { l: "Illustrative filing-research simulation", v: usage.capex, c: "bg-warning", r: `${PLAYBOOKS.find((p) => p.id === "capex")?.credits ?? 8} cr` },
  ];
  const total = totalPoolCredits + graceCreditsUsed;
  const checks = [
    { l: "Simulated Active Seats", v: `${seats} seats`, ok: seats >= 3, t: "Demo threshold: ≥3 active seats" },
    { l: "Source Inspector Interactions", v: `${clicks} actions`, ok: clicks >= 3, t: "Local demo interactions only; not proof of trust" },
    { l: "Cross-Group Workbook Shares", v: `${shares} group${shares > 1 ? "s" : ""}`, ok: shares >= 2, t: shares >= 2 ? "TMT + Leveraged Finance (simulated)" : "Needs ≥2 groups" },
    { l: "Completed Workflows", v: `${completedWorkflows} runs`, ok: completedWorkflows >= 2, t: "Threshold: ≥2 completed demo workflows" },
    { l: "Senior Stakeholder Review", v: stakeholderApproved ? "Simulated" : "Not recorded", ok: stakeholderApproved, t: "Local VP review simulation; not a real approval" },
  ];
  const qualified = seats >= 3 && shares >= 2 && clicks >= 3 && completedWorkflows >= 2 && stakeholderApproved;
  const [expansionRequested, setExpansionRequested] = useState(false);
  const stages = [
    { label: "Individual activation", detail: "At least one completed workflow in this local demo.", met: completedWorkflows >= 1, instrumented: true },
    { label: "Repeat-workflow activity", detail: "At least two completed demo runs; this does not represent separate sessions or retained usage.", met: completedWorkflows >= 2, instrumented: true },
    { label: "Team adoption", detail: "At least three simulated active seats; no invitations or real users are provisioned.", met: seats >= 3, instrumented: true },
    { label: "Cross-group adoption", detail: "Two groups toggled in the local simulation; no real artifact was shared.", met: shares >= 2, instrumented: true },
    { label: "Commercial expansion", detail: "Not measured: no paid conversion, procurement, renewal, account-owner, or contract data is connected.", met: false, instrumented: false },
  ];
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-foreground/30 animate-in fade-in" onClick={onClose} />
      <div className="relative h-full min-w-0 w-full max-w-lg overflow-y-auto border-l border-border bg-card p-6 shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Watchtower — Project Credit Meter</h2>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-1 font-mono text-sm text-muted-foreground">Credit usage & expansion telemetry by project</div>
        <p className="mt-1 text-[11px] text-muted-foreground">Illustrative prototype assumptions only · not Rogo pricing or a published credit schedule.</p>
        <div className={`mt-2 font-mono text-xs ${graceCreditsUsed > 0 ? "text-grace" : "text-muted-foreground"}`}>
          {remainingCredits} / {totalPoolCredits} Credits Remaining{graceCreditsUsed > 0 && ` · ${graceCreditsUsed} / ${GRACE_BUFFER} Grace Buffer Used`}
        </div>
        {(poolDepleted || remainingCredits === 0) && <Button variant="outline" onClick={() => setExpansionRequested(true)} className="mt-3 h-auto w-full whitespace-normal border-grace/40 bg-grace/5 py-2 text-grace">
          <Plus className="h-4 w-4" />Request admin-approved pool expansion (+100 credits)
        </Button>}
        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-muted">
          {parts.map((p) => <div key={p.l} className={`${p.c} transition-all`} style={{ width: `${(p.v / total) * 100}%` }} />)}
        </div>
        <ul className="mt-3 space-y-1.5 text-xs">
          {parts.map((p) => <li key={p.l} className="flex items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-2"><span className={`h-2 w-2 shrink-0 rounded-full ${p.c}`} /><span>{p.l}: <span className="whitespace-nowrap font-mono">{p.r}</span></span></span><span className="shrink-0 font-mono">{p.v} cr used</span></li>)}
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Illustrative high-complexity multi-document scenario (not a current demo playbook): 60–70 credits.</p>
        <div className="mt-6 rounded-lg border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold">Grace Buffer Simulation</div>
            <Toggle on={overdraft} onChange={setOverdraft} label="Auto-Buffer Overdraft" />
          </div>
          <div className={`mt-1 font-mono text-xs ${overdraft ? "text-success" : "text-muted-foreground"}`}>{overdraft ? `Demo grace buffer enabled (+${GRACE_BUFFER} illustrative credits)` : "Hard stop at 0 credits"}</div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">A small grace allowance protects an in-progress workflow near the project budget boundary. This local simulation has no billing, invoice, payment authorization, or post-deal reconciliation.</p>
          <Button onClick={() => setExpansionRequested(true)} className="mt-3 h-auto w-full whitespace-normal rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">Simulate Admin-Approved Pool Expansion (+100 Credits)</Button>
          {expansionRequested && <div className="mt-3 rounded-md border border-grace/40 bg-grace/5 p-3" role="status">
            <div className="text-sm font-semibold">Pool expansion request · +100 credits</div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">In a real enterprise workflow, the project owner or account administrator would review this request before the allocation changes. This prototype simulates that approval locally; no actual administrator, billing system, or payment service is connected.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => { topUp(); setExpansionRequested(false); }} className="h-auto whitespace-normal px-3 py-2 text-xs">Simulate admin approval · add 100 credits</Button>
              <Button variant="outline" onClick={() => setExpansionRequested(false)} className="h-auto px-3 py-2 text-xs">Cancel request</Button>
            </div>
          </div>}
        </div>
        <div className="mt-6">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-warning">Growth PM View · Expansion Hypotheses</div>
          <div className="mt-3 divide-y divide-border rounded-lg border border-border">
            {checks.map((c) => (
              <div key={c.l} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div><div className="font-medium">{c.l}</div><div className="text-xs text-muted-foreground">{c.t}</div></div>
                <div className="flex shrink-0 items-center gap-2 font-mono text-xs">{c.v}<span className={`flex h-5 w-5 items-center justify-center rounded-full ${c.ok ? "bg-success text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{c.ok ? <Check className="h-3 w-3" /> : "–"}</span></div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Expansion journey · local demo simulation</div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">These are staged product hypotheses backed only by local demo controls. They are not observed customer events, retention cohorts, product-qualified leads, or commercial outcomes.</p>
            <ol className="mt-3 space-y-2">
              {stages.map((stage, index) => (
                <li key={stage.label} className="flex items-start gap-3 rounded-md border border-border px-3 py-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">{stage.label}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{stage.detail}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${stage.instrumented ? stage.met ? "bg-success/10 text-success" : "bg-muted text-muted-foreground" : "bg-warning/10 text-warning"}`}>{stage.instrumented ? stage.met ? "Demo threshold met" : "Not yet met" : "Not instrumented"}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className={`mt-4 rounded-lg border p-4 text-sm ${qualified ? "border-success bg-success text-primary-foreground" : "border-border bg-muted/50 text-muted-foreground"}`}>
            {qualified
              ? <><span className="font-semibold">Demo Signals Met: </span>Demo expansion signals met — validate with account owner, procurement, security, and real usage data before commercial qualification</>
              : "Not yet met — requires 3 simulated seats, 2 groups, 3 inspector interactions, 2 completed demo workflows, and simulated senior review. These are unvalidated hypotheses, not PQL criteria."}
          </div>
        </div>
      </div>
    </div>
  );
}
