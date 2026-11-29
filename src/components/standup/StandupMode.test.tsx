import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createStore } from "../../lib/storage";
import { CheckInsProvider } from "../../state/CheckInsProvider";
import { createMemoryStorage, sampleCheckIns, TODAY } from "../../test/fixtures";
import { StandupMode } from "./StandupMode";

afterEach(cleanup);

function setup() {
  const onClose = vi.fn();
  const store = createStore({ storage: createMemoryStorage(), seed: sampleCheckIns, now: () => TODAY });
  render(<CheckInsProvider store={store}><StandupMode open onClose={onClose} today={TODAY} /></CheckInsProvider>);
  return { onClose, dialog: screen.getByRole("dialog", { name: "Standup mode" }) };
}
const name = () => screen.getByRole("heading", { level: 2 }).textContent;

describe("StandupMode", () => {
  it("arrow keys change the shown person", async () => {
    const { dialog } = setup();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(name()).toBe("Jo");
    expect(screen.getByText("Person 1 of 4")).toBeInTheDocument();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(await screen.findByText("Person 2 of 4")).toBeInTheDocument();
    await vi.waitFor(() => expect(name()).not.toBe("Jo"));
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    await vi.waitFor(() => expect(name()).toBe("Jo"));
  });

  it("Escape calls onClose", () => {
    const { onClose, dialog } = setup();
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
