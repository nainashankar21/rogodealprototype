import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DealRoom } from "@/components/rogo/DealRoom";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function launch() {
  fireEvent.click(screen.getByRole("button", { name: /Launch Deal Workspace/ }));
  act(() => vi.advanceTimersByTime(650));
}

function pool() {
  return screen.getByRole("button", { name: /Project Pool:/ });
}

function share() {
  fireEvent.click(screen.getByRole("button", { name: /Export Dynamic Workbook/ }));
}

function addSeat() {
  fireEvent.click(screen.getByRole("button", { name: /Add Seat · Managing Director/ }));
}

function crossGroup() {
  fireEvent.click(screen.getByRole("button", { name: /Loop in Leveraged Finance Group/ }));
}

function triggerValue(label: string) {
  const row = screen.getByText(label).parentElement?.parentElement;
  if (!row) throw new Error(`Missing trigger: ${label}`);
  return row;
}

describe("Deal room prototype rules", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    render(<DealRoom />);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("starts with a full 50-credit pool and no compute usage", () => {
    expect(pool()).toHaveTextContent("50 / 50");
    fireEvent.click(pool());
    expect(screen.getAllByText("0 cr used")).toHaveLength(3);
  });

  it("launches the 8-credit comps run exactly once", () => {
    launch();
    expect(pool()).toHaveTextContent("42 / 50");
    fireEvent.click(screen.getByRole("button", { name: /Connect Sources/ }));
    launch();
    expect(pool()).toHaveTextContent("42 / 50");
    fireEvent.click(pool());
    expect(screen.getByText("8 cr used")).toBeInTheDocument();
  });

  it("deducts 15 credits when switching to the VDR audit", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /AGENT PLAYBOOK B/ }));
    act(() => vi.advanceTimersByTime(650));
    expect(pool()).toHaveTextContent("27 / 50");
  });

  it("deducts 2 credits when switching to the custom lookup", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: /^Run$/ }));
    act(() => vi.advanceTimersByTime(650));
    expect(pool()).toHaveTextContent("40 / 50");
  });

  it("defaults to six companies, seven columns and CrowdStrike's 15.0x citation", () => {
    launch();
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("columnheader")).toHaveLength(7);
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    const crwd = within(table).getByText("CrowdStrike").closest("tr");
    if (!crwd) throw new Error("Missing CrowdStrike row");
    expect(within(crwd).getAllByRole("cell")[3]).toHaveTextContent("15.0x");
    const inspector = screen.getByRole("complementary");
    expect(inspector).toHaveTextContent("$86.9B");
    expect(inspector).toHaveTextContent("$0.8B");
    expect(inspector).toHaveTextContent("$3.5B");
    expect(screen.getByRole("button", { name: "Verify & Lock Cell" })).toBeEnabled();
  });

  it("increments citation audits once when verifying and locking the selected cell", () => {
    launch();
    fireEvent.click(screen.getByRole("button", { name: "Verify & Lock Cell" }));
    expect(screen.getByRole("button", { name: "Verified & Locked" })).toBeDisabled();
    fireEvent.click(pool());
    expect(triggerValue("Citation Audit Clicks")).toHaveTextContent("17 clicks");
  });

  it("keeps the VDR sandbox active until its connection switch is turned off", () => {
    const vdr = screen.getByRole("switch", { name: "Virtual Data Room (Intralinks / Datasite)" });
    expect(vdr).toHaveAttribute("aria-checked", "true");
    fireEvent.click(vdr);
    expect(vdr).toHaveAttribute("aria-checked", "false");
  });

  it("qualifies with one added active seat and two shared groups, with at least 19 audits", () => {
    launch();
    share();
    addSeat();
    crossGroup();
    fireEvent.click(screen.getByRole("button", { name: /View Pricing/ }));
    expect(triggerValue("Active Deal Seats")).toHaveTextContent("3 seats");
    expect(triggerValue("Citation Audit Clicks")).toHaveTextContent("19 clicks");
    expect(triggerValue("Cross-Group Workbook Shares")).toHaveTextContent("2 groups");
    expect(screen.getByText("Enterprise Qualified:")).toBeInTheDocument();
  });

  it("also qualifies when cross-group sharing happens before adding the seat", () => {
    launch();
    share();
    crossGroup();
    addSeat();
    fireEvent.click(pool());
    expect(triggerValue("Citation Audit Clicks")).toHaveTextContent("19 clicks");
    expect(screen.getByText("Enterprise Qualified:")).toBeInTheDocument();
  });

  it("does not qualify from cross-group sharing without an added seat", () => {
    launch();
    share();
    crossGroup();
    fireEvent.click(pool());
    expect(triggerValue("Active Deal Seats")).toHaveTextContent("2 seats");
    expect(triggerValue("Citation Audit Clicks")).toHaveTextContent("16 clicks");
    expect(screen.queryByText("Enterprise Qualified:")).not.toBeInTheDocument();
  });
});