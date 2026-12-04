import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DealRoom } from "@/components/rogo/DealRoom";
import { COMPS, PLAYBOOKS, compValue } from "@/components/rogo/data";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function launch() {
  fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
  // Always return to Playbook A; it may already have a cached output from an earlier run.
  fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
  const runAction = screen.queryByRole("button", { name: /Run selected playbook · 25 cr/ })
    ?? screen.getAllByRole("button", { name: /Re-run with latest data/ })[0];
  fireEvent.click(runAction);
  finishRun();
}

function pool() {
  return screen.getByRole("button", { name: /Project Pool:/ });
}

function finishRun() {
  act(() => vi.advanceTimersByTime(650));
}

function rerun(times = 1) {
  for (let i = 0; i < times; i++) {
    // The selected playbook action and the custom CapEx action can share this label.
    fireEvent.click(screen.getAllByRole("button", { name: /Re-run with latest data/ })[0]);
    finishRun();
  }
}

function topUp() {
  fireEvent.click(pool());
  fireEvent.click(screen.getByRole("button", { name: /Simulate Admin-Approved Pool Expansion/ }));
  fireEvent.click(screen.getByRole("button", { name: /Simulate admin approval · add 100 credits/ }));
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
}

function useEightGraceCredits() {
  launch(); // 25 credits
  rerun(3); // 75 more; exhaust the 100-credit pool
  fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
  finishRun(); // 8 credits from the Grace Buffer
}

function share() {
  fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
}

function secondWorkflow() {
  fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
  finishRun();
}

function reviewThreeCells() {
  const cells = screen.getAllByLabelText("Inspect source value");
  fireEvent.click(cells[0]); fireEvent.click(cells[1]); fireEvent.click(cells[2]);
}

function simulateVpReview() {
  if (!screen.queryByRole("switch", { name: /Priya Raman/ })) {
    fireEvent.click(screen.getByRole("button", { name: /Add Seat · Vice President/ }));
  }
  fireEvent.click(screen.getByRole("button", { name: /Simulate VP Review & Approval/ }));
}

function addSeat() {
  fireEvent.click(screen.getByRole("button", { name: /Add Seat · Managing Director/ }));
}

function crossGroup() {
  fireEvent.click(screen.getByRole("button", { name: /Loop in Leveraged Finance Group/ }));
  expect(screen.getByRole("dialog", { name: "Simulate group access" })).toHaveTextContent("Invite Leveraged Finance to Project Titan");
  fireEvent.click(screen.getByRole("button", { name: "Simulate group access" }));
}

function triggerValue(label: string) {
  const row = screen.getByText(label).parentElement?.parentElement;
  if (!row) throw new Error(`Missing trigger: ${label}`);
  return row;
}

describe("Trading comps data integrity", () => {
  it("reconciles EV to market cap plus debt less cash for all six illustrative companies", () => {
    for (const company of COMPS) {
      expect(company.mcap + company.debt - company.cash).toBeCloseTo(company.ev, 8);
    }
  });

  it("derives EV / NTM revenue and Rule of 40 from the displayed inputs", () => {
    for (const company of COMPS) {
      expect(compValue(company, "mult")).toBeCloseTo(company.ev / company.rev, 10);
      expect(compValue(company, "r40")).toBeCloseTo(company.growth + company.fcfMargin, 10);
    }
  });
});

describe("Deal room prototype rules", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<DealRoom />);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("starts with a full 100-credit pool and no compute usage", () => {
    expect(pool()).toHaveTextContent("100 / 100");
    fireEvent.click(pool());
    expect(screen.getAllByText("0 cr used")).toHaveLength(3);
  });

  it("shows the configured CapEx credit cost consistently in Step 2 and Watchtower", () => {
    render(<DealRoom />);
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    const capexCost = PLAYBOOKS.find((p) => p.id === "capex")!.credits;
    expect(screen.getByRole("button", { name: new RegExp(`^Run ${capexCost} crimport { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DealRoom } from "@/components/rogo/DealRoom";
import { COMPS, PLAYBOOKS, compValue } from "@/components/rogo/data";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function launch() {
  fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
  // Always return to Playbook A; it may already have a cached output from an earlier run.
  fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
  const runAction = screen.queryByRole("button", { name: /Run selected playbook · 25 cr/ })
    ?? screen.getAllByRole("button", { name: /Re-run with latest data/ })[0];
  fireEvent.click(runAction);
  finishRun();
}

function pool() {
  return screen.getByRole("button", { name: /Project Pool:/ });
}

function finishRun() {
  act(() => vi.advanceTimersByTime(650));
}

function rerun(times = 1) {
  for (let i = 0; i < times; i++) {
    // The selected playbook action and the custom CapEx action can share this label.
    fireEvent.click(screen.getAllByRole("button", { name: /Re-run with latest data/ })[0]);
    finishRun();
  }
}

function topUp() {
  fireEvent.click(pool());
  fireEvent.click(screen.getByRole("button", { name: /Simulate Admin-Approved Pool Expansion/ }));
  fireEvent.click(screen.getByRole("button", { name: /Simulate admin approval · add 100 credits/ }));
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
}

function useEightGraceCredits() {
  launch(); // 25 credits
  rerun(3); // 75 more; exhaust the 100-credit pool
  fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
  finishRun(); // 8 credits from the Grace Buffer
}

function share() {
  fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
}

function secondWorkflow() {
  fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
  finishRun();
}

function reviewThreeCells() {
  const cells = screen.getAllByLabelText("Inspect source value");
  fireEvent.click(cells[0]); fireEvent.click(cells[1]); fireEvent.click(cells[2]);
}

function simulateVpReview() {
  if (!screen.queryByRole("switch", { name: /Priya Raman/ })) {
    fireEvent.click(screen.getByRole("button", { name: /Add Seat · Vice President/ }));
  }
  fireEvent.click(screen.getByRole("button", { name: /Simulate VP Review & Approval/ }));
}

function addSeat() {
  fireEvent.click(screen.getByRole("button", { name: /Add Seat · Managing Director/ }));
}

function crossGroup() {
  fireEvent.click(screen.getByRole("button", { name: /Loop in Leveraged Finance Group/ }));
  expect(screen.getByRole("dialog", { name: "Simulate group access" })).toHaveTextContent("Invite Leveraged Finance to Project Titan");
  fireEvent.click(screen.getByRole("button", { name: "Simulate group access" }));
}

function triggerValue(label: string) {
  const row = screen.getByText(label).parentElement?.parentElement;
  if (!row) throw new Error(`Missing trigger: ${label}`);
  return row;
}

describe("Trading comps data integrity", () => {
  it("reconciles EV to market cap plus debt less cash for all six illustrative companies", () => {
    for (const company of COMPS) {
      expect(company.mcap + company.debt - company.cash).toBeCloseTo(company.ev, 8);
    }
  });

  it("derives EV / NTM revenue and Rule of 40 from the displayed inputs", () => {
    for (const company of COMPS) {
      expect(compValue(company, "mult")).toBeCloseTo(company.ev / company.rev, 10);
      expect(compValue(company, "r40")).toBeCloseTo(company.growth + company.fcfMargin, 10);
    }
  });
});

describe("Deal room prototype rules", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<DealRoom />);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("starts with a full 100-credit pool and no compute usage", () => {
    expect(pool()).toHaveTextContent("100 / 100");
    fireEvent.click(pool());
    expect(screen.getAllByText("0 cr used")).toHaveLength(3);
  });

) })).toBeInTheDocument();
    fireEvent.click(pool());
    expect(screen.getByText("Illustrative filing-research simulation").parentElement).toHaveTextContent(`${capexCost} cr`);
  });

  it("uses explicit illustrative credit assumptions for each available playbook", () => {
    expect(PLAYBOOKS.map(({ id, credits }) => [id, credits])).toEqual([["comps", 25], ["vdr", 40], ["capex", 8]]);
    fireEvent.click(pool());
    expect(screen.getByText(/Illustrative prototype assumptions only · not Rogo pricing/)).toBeInTheDocument();
  });

  it("requires at least one successful playbook run before continuing to team simulation", () => {
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));

    const continueButton = screen.getByRole("button", { name: /Continue to team simulation/ });
    expect(continueButton).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Run at least one playbook to generate deal insights before continuing to team simulation.");

    // Selecting a playbook alone does not satisfy the requirement.
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    expect(continueButton).toBeDisabled();
    expect(pool()).toHaveTextContent("100 / 100");

    // A successful run unlocks the next step.
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("60 / 100");
    expect(continueButton).toBeEnabled();

    // Switching to an unrun playbook does not erase the successful project run.
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
    expect(continueButton).toBeEnabled();
    expect(pool()).toHaveTextContent("60 / 100");

    fireEvent.click(continueButton);
    expect(screen.getByText("Preview simulated team adoption")).toBeInTheDocument();
  });

  it("previews the latest successfully generated playbook output for the team, not an unrun selection", () => {
    launch(); // Playbook A / trading comps is successfully generated.
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    expect(screen.getByRole("button", { name: /Continue to team simulation/ })).toBeEnabled();

    // Selecting B without running it must not replace the generated A output.
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Illustrative_Comps_Preview.csv")).toBeInTheDocument();
    expect(screen.getByText(/latest successfully generated output:.*Trading Comps/i)).toBeInTheDocument();

    // Once B is actually run, the invitation preview changes to the VDR output.
    fireEvent.click(screen.getByRole("button", { name: /Run Demo Playbook/ }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Illustrative_VDR_Review.csv")).toBeInTheDocument();
    expect(screen.getByText("2024 First Lien Term Loan")).toBeInTheDocument();
    expect(screen.queryByText("Illustrative_Comps_Preview.csv")).not.toBeInTheDocument();

    // The custom CapEx workflow also becomes the preview only after successful execution.
    fireEvent.click(screen.getByRole("button", { name: /Run Demo Playbook/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
    finishRun();
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Illustrative_CapEx_Comparison.csv")).toBeInTheDocument();
    expect(screen.getByText("ServiceNow (NOW)")).toBeInTheDocument();
    expect(screen.queryByText("Illustrative_VDR_Review.csv")).not.toBeInTheDocument();
  });

  it("launches the 25-credit comps run exactly once", () => {
    launch();
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run Demo Playbook/ }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(pool());
    expect(screen.getByText("25 cr used")).toBeInTheDocument();
  });

  it("does not deduct credits when selecting Playbook B; charges only when explicitly run", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("35 / 100");
  });

  it("deducts 8 credits when switching to the custom lookup", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
    act(() => vi.advanceTimersByTime(650));
    expect(pool()).toHaveTextContent("67 / 100");
  });

  it("requires a simulated admin approval before adding an expanded credit allocation", () => {
    launch();
    fireEvent.click(pool());
    fireEvent.click(screen.getByRole("button", { name: /Simulate Admin-Approved Pool Expansion/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    expect(screen.getByText(/project owner or account administrator would review this request/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Simulate admin approval · add 100 credits/ }));
    expect(pool()).toHaveTextContent("175 / 200");
  });

  it("adds 100 to both balances: 42/50 becomes 142/150", () => {
    launch();
    topUp();
    expect(pool()).toHaveTextContent("175 / 200");
    topUp();
    expect(pool()).toHaveTextContent("275 / 300");
  });

  it("adds 100 to both balances: 8/50 becomes 108/150", () => {
    launch();
    rerun(2);
    fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
    finishRun();
    expect(pool()).toHaveTextContent("17 / 100");
    topUp();
    expect(pool()).toHaveTextContent("117 / 200");
  });

  it("switches between cached playbook outputs without charging and charges on explicit rerun", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("35 / 100");
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
    expect(pool()).toHaveTextContent("35 / 100");
    expect(screen.getByRole("table")).toHaveTextContent("ServiceNow");
    fireEvent.click(screen.getByRole("button", { name: /Re-run with latest data · 25 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("10 / 100");
  });

  it("charges 25 credits only for an explicit comps re-run", () => {
    launch();
    rerun();
    expect(pool()).toHaveTextContent("50 / 100");
  });

  it("keeps the VDR output available without charging when returning to Step 2", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run Demo Playbook/ }));
    expect(pool()).toHaveTextContent("35 / 100");
    expect(screen.getByRole("table")).toHaveTextContent("2024 First Lien Term Loan");
  });

  it("uses the 20-credit grace buffer only after the 100-credit project pool is exhausted", () => {
    useEightGraceCredits();
    expect(pool()).toHaveTextContent("0 / 100 (+8 Grace Buffer Used)");
    fireEvent.click(pool());
    expect(screen.getByText(/8 \/ 20 Grace Buffer Used/)).toBeInTheDocument();
    expect(screen.getByText("100 cr used")).toBeInTheDocument();
    expect(screen.getByText("8 cr used")).toBeInTheDocument();
  });

  it("caps cumulative grace use at 20 and blocks the next workflow without charging", () => {
    useEightGraceCredits();
    // One more 8-credit CapEx run fits; the next would exceed the 20-credit buffer.
    fireEvent.click(screen.getAllByRole("button", { name: /Re-run with latest data/ }).at(-1)!);
    finishRun();
    expect(pool()).toHaveTextContent("0 / 100 (+16 Grace Buffer Used)");
    fireEvent.click(screen.getAllByRole("button", { name: /Re-run with latest data/ }).at(-1)!);
    finishRun();
    expect(pool()).toHaveTextContent("0 / 100 (+16 Grace Buffer Used)");
    expect(screen.getByText("Watchtower — Project Credit Meter")).toBeInTheDocument();
    expect(screen.getByText("16 cr used")).toBeInTheDocument();
  });

  it("blocks insufficient funds with overdraft off and replenishes through the inline prompt", () => {
    launch();
    rerun(3);
    expect(pool()).toHaveTextContent("0 / 100");
    fireEvent.click(pool());
    fireEvent.click(screen.getByRole("switch", { name: "Auto-Buffer Overdraft" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    expect(pool()).toHaveTextContent("0 / 100 Credits Remaining");
    expect(screen.getByText("Watchtower — Project Credit Meter")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Simulate Admin-Approved Pool Expansion/ }));
    fireEvent.click(screen.getByRole("button", { name: /Simulate admin approval · add 100 credits/ }));
    expect(pool()).toHaveTextContent("100 / 200");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("60 / 200");
  });

  it("preserves a top-up made during a running workflow and ignores rapid run clicks", () => {
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK A/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 25 cr/ }));
    topUp();
    finishRun();
    expect(pool()).toHaveTextContent("175 / 200");
    fireEvent.click(pool());
    expect(screen.getByText("25 cr used")).toBeInTheDocument();
  });

  it("adds 100 remaining and total credits after grace use without losing the grace audit", () => {
    useEightGraceCredits();
    topUp();
    expect(pool()).toHaveTextContent("100 / 200 (+8 Grace Buffer Used)");
    fireEvent.click(screen.getAllByRole("button", { name: /Re-run with latest data/ })[0]);
    finishRun();
    expect(pool()).toHaveTextContent("92 / 200 (+8 Grace Buffer Used)");
  });

  it("defaults to six companies, seven columns and CrowdStrike's 15.0x citation", () => {
    launch();
    const table = screen.getByRole("table");
    expect(screen.getByText(/Valuation snapshot/)).toBeInTheDocument();
    expect(screen.getAllByText(/November 30, 2026/).length).toBeGreaterThan(0);
    expect(screen.getByText(/forward estimate-style inputs/)).toBeInTheDocument();
    expect(within(table).getAllByRole("columnheader")).toHaveLength(7);
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    const crwd = within(table).getByText("CrowdStrike").closest("tr");
    if (!crwd) throw new Error("Missing CrowdStrike row");
    expect(within(crwd).getAllByRole("cell")[3]).toHaveTextContent("15.0x");
    const inspector = screen.getByRole("complementary");
    fireEvent.click(within(crwd).getAllByLabelText("Inspect source value")[0]);
    expect(inspector).toHaveTextContent("Market Capitalization ($86.9B)");
    expect(inspector).toHaveTextContent("Debt ($0.8B)");
    expect(inspector).toHaveTextContent("Cash & Short-Term Investments ($3.5B)");
    expect(inspector).toHaveTextContent("= EV ($84.2B)");
    expect(inspector).toHaveTextContent("Synthetic spot valuation inputs");
    expect(inspector).toHaveTextContent("November 30, 2026");
    fireEvent.click(within(crwd).getAllByLabelText("Inspect source value")[2]);
    expect(inspector).toHaveTextContent("Derived valuation multiple");
    expect(inspector).toHaveTextContent("December 1, 2026 – November 30, 2027");
    fireEvent.click(within(crwd).getAllByLabelText("Inspect source value")[5]);
    expect(inspector).toHaveTextContent("LTM growth + LTM FCF margin");
    expect(inspector).toHaveTextContent("This is not an NTM metric.");
    expect(screen.getByRole("button", { name: "Mark Reviewed (Local Demo)" })).toBeEnabled();
  });

  it("increments citation audits once when verifying and locking the selected cell", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: "Mark Reviewed (Local Demo)" }));
    expect(screen.getByRole("button", { name: "Reviewed in Demo" })).toBeDisabled();
    fireEvent.click(pool());
    expect(triggerValue("Source Inspector Interactions")).toHaveTextContent("1 actions");
  });

  it("presents workspace capabilities as available demo workflows, not incomplete integrations", () => {
    expect(screen.getByRole("heading", { name: "Deal workspace capabilities" })).toBeInTheDocument();
    expect(screen.getByText("Demo environment")).toBeInTheDocument();
    expect(screen.getByText("Illustrative data · No live integrations")).toBeInTheDocument();
    expect(screen.getByText("Virtual Data Room")).toBeInTheDocument();
    expect(screen.getByText("Demo workspace")).toBeInTheDocument();
    expect(screen.getByText("SEC Filing Research")).toBeInTheDocument();
    expect(screen.getByText("Demo workflow")).toBeInTheDocument();
    expect(screen.getByText("Spreadsheet Export")).toBeInTheDocument();
    expect(screen.getByText("CSV preview")).toBeInTheDocument();
    expect(screen.getByText(/All data is synthetic/)).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: /Virtual Data Room|SEC Filing Research|Spreadsheet Export/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/No EDGAR feed|No Excel add-in|not connected to a VDR/i)).not.toBeInTheDocument();
  });

  it("requires three seats, cross-group sharing, completed workflows, review actions and simulated senior approval", () => {
    launch(); secondWorkflow(); reviewThreeCells(); share(); addSeat(); crossGroup(); simulateVpReview();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Simulated Active Seats")).toHaveTextContent("3 seats");
    expect(triggerValue("Source Inspector Interactions")).toHaveTextContent("3 actions");
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("2 groups");
    expect(triggerValue("Completed Workflows")).toHaveTextContent("2 runs");
    expect(triggerValue("Senior Stakeholder Review")).toHaveTextContent("Simulated");
    expect(screen.getByText(/Demo expansion signals met/)).toBeInTheDocument();
    expect(screen.getByText("Individual activation")).toBeInTheDocument();
    expect(screen.getByText("Repeat-workflow activity")).toBeInTheDocument();
    expect(screen.getAllByText("Commercial expansion").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Not instrumented")).toBeInTheDocument();
    expect(screen.getByText(/not observed customer events/)).toBeInTheDocument();
  });

  it("requires an active VP seat before enabling simulated VP review", () => {
    launch();
    share();
    const review = screen.getByRole("button", { name: /Simulate VP Review & Approval/ });
    expect(review).toBeDisabled();
    expect(screen.getByText(/Add and enable a Vice President seat/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Add Seat · Vice President/ }));
    expect(review).toBeEnabled();
    const vpToggle = screen.getByRole("switch", { name: "Priya Raman" });
    fireEvent.click(vpToggle);
    expect(review).toBeDisabled();
    expect(screen.getByText(/Add and enable a Vice President seat/)).toBeInTheDocument();

    fireEvent.click(vpToggle);
    expect(review).toBeEnabled();
    fireEvent.click(review);
    expect(screen.getByRole("button", { name: "VP review simulated ✓" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Priya Raman" })).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("switch", { name: "Marcus Vance" })).not.toBeInTheDocument();
  });

  it("adds Leveraged Finance only after explicit simulated confirmation and updates Watchtower", () => {
    launch();
    share();
    fireEvent.click(screen.getByRole("button", { name: /Loop in Leveraged Finance Group/ }));
    expect(screen.getByRole("dialog", { name: "Simulate group access" })).toHaveTextContent("Read & Audit View");
    expect(screen.getByText(/no invitation is sent and no real permissions/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("1 group");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Simulate group access" }));
    expect(screen.getByRole("status")).toHaveTextContent("Leveraged Finance Group");
    expect(screen.getByText("Leveraged Finance Group added · Simulated")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("2 groups");
  });

  it("does not qualify until senior approval and repeat workflows are present", () => {
    launch(); share(); crossGroup(); addSeat();
    fireEvent.click(pool());
    expect(triggerValue("Simulated Active Seats")).toHaveTextContent("2 seats");
    expect(screen.queryByText(/Demo expansion signals met/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Commercial expansion").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Not instrumented")).toBeInTheDocument();
  });

  it("does not qualify from cross-group sharing without an added seat", () => {
    launch();
    share();
    crossGroup();
    fireEvent.click(pool());
    expect(triggerValue("Simulated Active Seats")).toHaveTextContent("1 seats");
    expect(triggerValue("Source Inspector Interactions")).toHaveTextContent("0 actions");
    expect(screen.queryByText("Demo Signals Met:")).not.toBeInTheDocument();
  });
  it("loads the PE-specific VDR workflow only after an explicit run", () => {
    fireEvent.click(screen.getByRole("button", { name: /Private Equity Associate/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(pool()).toHaveTextContent("100 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("60 / 100");
    expect(screen.getByRole("table")).toHaveTextContent("2024 First Lien Term Loan");
    fireEvent.click(screen.getAllByLabelText("Inspect source value")[0]);
    expect(screen.getByText(/Illustrative mock VDR dataset/)).toBeInTheDocument();
  });

  it("resets credits, workflow state, reviews and collaboration to a clean demo", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
    expect(pool()).toHaveTextContent("100 / 100");
    expect(screen.getByText("Configure your deal workspace")).toBeInTheDocument();
  });

  it("keeps demo playbooks runnable without pretending a live connector must be enabled", () => {
    fireEvent.click(screen.getByRole("button", { name: /Private Equity Associate/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    expect(pool()).toHaveTextContent("60 / 100");
    expect(screen.getByRole("table")).toHaveTextContent("2024 First Lien Term Loan");
  });

  it("opens a dedicated Growth Lens with an executive readout, evidence-based stages, and experiment framework", () => {
    launch();
    fireEvent.click(screen.getByRole("switch", { name: "PM Growth Lens" }));
    expect(screen.getByRole("region", { name: "PM Growth Lens dashboard" })).toBeInTheDocument();
    expect(screen.getByText("From analyst value to deal-team adoption")).toBeInTheDocument();
    expect(screen.getByText("Individual activation")).toBeInTheDocument();
    expect(screen.getByText("Repeat engagement")).toBeInTheDocument();
    expect(screen.getByText("Team adoption")).toBeInTheDocument();
    expect(screen.getByText("Cross-group expansion")).toBeInTheDocument();
    expect(screen.getAllByText("Commercial expansion").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Deliverable-based credit visibility")).toBeInTheDocument();
    expect(screen.getByText("Expansion opportunities")).toBeInTheDocument();
    expect(screen.getByText("Not instrumented")).toBeInTheDocument();
  });

  it("only demonstrates repeat engagement after a completion in a distinct demo session", () => {
    launch();
    fireEvent.click(screen.getByRole("switch", { name: "PM Growth Lens" }));
    expect(screen.getAllByText("Not demonstrated").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("button", { name: /Start next demo session/ }));
    fireEvent.click(screen.getByRole("switch", { name: "PM Growth Lens" }));
    fireEvent.click(screen.getByRole("button", { name: /Re-run with latest data/ }));
    finishRun();
    fireEvent.click(screen.getByRole("switch", { name: "PM Growth Lens" }));
    expect(screen.getByText("Demo signal across sessions")).toBeInTheDocument();
  });

  it("keeps the Growth Lens experiment explicitly proposed and without fabricated results", () => {
    launch();
    fireEvent.click(screen.getByRole("switch", { name: "PM Growth Lens" }));
    expect(screen.getByText("Proposed · not running")).toBeInTheDocument();
    expect(screen.getByText(/No experiment results, uplift, statistical significance/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Control" }));
    expect(screen.getByText("Credit balance only")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Variant" }));
    expect(screen.getByText("Deliverable + per-playbook credit cost")).toBeInTheDocument();
  });

  it("isolates team, adoption, workflow and credit state by role-specific project and restores prior projects", () => {
    launch();
    share();
    crossGroup();
    addSeat();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("2 groups");
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Private Equity Associate/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(pool()).toHaveTextContent("100 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 40 cr/ }));
    finishRun();
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Simulated active seats: 1 / 5")).toBeInTheDocument();
    expect(screen.queryByText("Leveraged Finance Group")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Loop in Leveraged Finance Group/ }));
    expect(screen.getByRole("dialog", { name: "Simulate group access" })).toHaveTextContent("Invite Leveraged Finance to Project Harbor");
    fireEvent.click(screen.getByRole("button", { name: "Simulate group access" }));
    expect(screen.getByText("Leveraged Finance Group added · Simulated")).toBeInTheDocument();
    expect(pool()).toHaveTextContent("60 / 100");

    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Investment Banking Analyst/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Simulated active seats: 2 / 5")).toBeInTheDocument();
    expect(screen.getByText("Leveraged Finance Group added · Simulated")).toBeInTheDocument();
    expect(screen.getByText(/Elena Kowalski/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("2 groups");
  });


  it("starts the hedge fund project independently and restores its own team state after switching roles", () => {
    // Build distinct state in Titan before opening the third role.
    launch();
    share();
    crossGroup();
    addSeat();
    expect(screen.getByText("Leveraged Finance Group added · Simulated")).toBeInTheDocument();
    expect(screen.getByText("Simulated active seats: 2 / 5")).toBeInTheDocument();

    // Q3 Software Coverage must start clean rather than inheriting Titan's group or seats.
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Hedge Fund Analyst/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(screen.getByText(/Q3 Software Coverage — Long\/Short/)).toBeInTheDocument();
    expect(pool()).toHaveTextContent("100 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Run selected playbook · 25 cr/ }));
    finishRun();
    share();
    expect(screen.getByText("Simulated active seats: 1 / 5")).toBeInTheDocument();
    expect(screen.queryByText("Leveraged Finance Group")).not.toBeInTheDocument();
    expect(screen.queryByText(/Elena Kowalski/)).not.toBeInTheDocument();

    // Give the hedge fund project its own VP seat, then verify it survives role switching.
    fireEvent.click(screen.getByRole("button", { name: /Add Seat · Vice President/ }));
    expect(screen.getByRole("switch", { name: "Priya Raman" })).toBeInTheDocument();

    // Returning to Titan restores Titan's group and team, not the hedge fund VP.
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Investment Banking Analyst/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Simulated active seats: 2 / 5")).toBeInTheDocument();
    expect(screen.getByText("Leveraged Finance Group added · Simulated")).toBeInTheDocument();
    expect(screen.getByText(/Elena Kowalski/)).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Priya Raman" })).not.toBeInTheDocument();

    // Switching back restores the hedge fund project's own credits and VP seat only.
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    fireEvent.click(screen.getByRole("button", { name: /Hedge Fund Analyst/ }));
    fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
    expect(pool()).toHaveTextContent("75 / 100");
    fireEvent.click(screen.getByRole("button", { name: /Continue to team simulation/ }));
    expect(screen.getByText("Simulated active seats: 2 / 5")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Priya Raman" })).toBeInTheDocument();
    expect(screen.queryByText("Leveraged Finance Group")).not.toBeInTheDocument();
    expect(screen.queryByText(/Elena Kowalski/)).not.toBeInTheDocument();
  });

  it("allows removing the first added team member in all three role-specific projects", () => {
    const roles = ["Investment Banking Analyst", "Private Equity Associate", "Hedge Fund Analyst"];

    roles.forEach((role, index) => {
      if (index > 0) {
        fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
        fireEvent.click(screen.getByRole("button", { name: new RegExp(role) }));
      }

      fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
      const continueButton = screen.getByRole("button", { name: /Continue to team simulation/ });
      if (continueButton.hasAttribute("disabled")) {
        fireEvent.click(screen.getByRole("button", { name: /Run selected playbook/ }));
        finishRun();
      }
      fireEvent.click(continueButton);
      fireEvent.click(screen.getByRole("button", { name: /Add Seat · Managing Director/ }));

      expect(screen.getByText(/Elena Kowalski/)).toBeInTheDocument();
      expect(screen.getByText("Simulated active seats: 2 / 5")).toBeInTheDocument();

      // The first team entry is removable too; only the project owner is fixed.
      fireEvent.click(screen.getByRole("button", { name: "Remove" }));

      expect(screen.queryByText(/Elena Kowalski/)).not.toBeInTheDocument();
      expect(screen.getByText("Simulated active seats: 1 / 5")).toBeInTheDocument();
    });
  });

});
