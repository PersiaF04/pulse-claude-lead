import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStore } from "../../lib/storage";
import { CheckInsProvider } from "../../state/CheckInsProvider";
import { createMemoryStorage, makeCheckIn, sampleCheckIns, TODAY } from "../../test/fixtures";
import { HistoryView } from "./HistoryView";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(TODAY);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const renderView = (seed = sampleCheckIns) =>
  render(
    <CheckInsProvider store={createStore({ storage: createMemoryStorage(), seed, now: () => TODAY })}>
      <HistoryView />
    </CheckInsProvider>,
  );

describe("HistoryView", () => {
  it("filters by person", async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole("heading", { level: 1, name: "Last 7 days" })).toBeTruthy();
    expect(screen.getByText(/Waiting on API keys/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Sam" }));
    expect(screen.getByRole("button", { name: "Sam" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText(/Waiting on API keys/)).toBeNull();
  });

  it("shows an empty state with a way back", async () => {
    const user = userEvent.setup();
    const seed = () => [
      makeCheckIn({ id: "a", person: "Alex" }),
      makeCheckIn({ id: "b", person: "Old", day: "2026-01-01" }),
    ];
    renderView(seed);
    await user.click(screen.getByRole("button", { name: "Old" }));
    expect(screen.getByText("No check-ins found")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Show everyone" }));
    expect(screen.queryByText("No check-ins found")).toBeNull();
  });
});
