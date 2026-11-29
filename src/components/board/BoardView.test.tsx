import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStore } from "../../lib/storage";
import type { CheckIn } from "../../lib/types";
import { CheckInsProvider } from "../../state/CheckInsProvider";
import { createMemoryStorage, makeCheckIn, sampleCheckIns, TODAY } from "../../test/fixtures";
import { BoardView } from "./BoardView";

const renderBoard = (seed: () => CheckIn[], onAdd = vi.fn()) => {
  const store = createStore({ storage: createMemoryStorage(), seed, now: () => TODAY });
  render(
    <CheckInsProvider store={store}>
      <BoardView onAdd={onAdd} />
    </CheckInsProvider>,
  );
  return onAdd;
};

describe("BoardView", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(TODAY);
  });
  afterEach(() => vi.useRealTimers());

  it("renders the open blocker first", () => {
    renderBoard(sampleCheckIns);
    expect(screen.getByRole("heading", { name: /^Today/ })).toBeInTheDocument();
    const names = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(names[0]).toBe("Jo");
    expect(names).toHaveLength(4);
  });

  it("shows the empty state with an add action", async () => {
    const onAdd = renderBoard(() => [makeCheckIn({ day: "2020-01-01" })]);
    vi.useRealTimers();
    await userEvent.click(screen.getByRole("button", { name: "Add my check-in" }));
    expect(onAdd).toHaveBeenCalledOnce();
  });
});
