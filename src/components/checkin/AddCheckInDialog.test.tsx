import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddCheckInDialog } from "./AddCheckInDialog";

const add = vi.fn();
vi.mock("../../state/CheckInsProvider", () => ({
  useCheckIns: () => ({ me: "Sam", add }),
}));

afterEach(() => {
  cleanup();
  add.mockReset();
});

function Host() {
  const [open, setOpen] = useState(true);
  return <AddCheckInDialog open={open} onOpenChange={setOpen} />;
}

describe("AddCheckInDialog", () => {
  it("shows plain-language errors on empty submit and does not add", async () => {
    const user = userEvent.setup();
    render(<Host />);
    expect((screen.getByLabelText("Your name") as HTMLInputElement).value).toBe("Sam");
    await user.click(screen.getByRole("button", { name: "Add my check-in" }));
    expect(screen.getByText("Please say what you did.")).toBeTruthy();
    expect(screen.getByText("Please pick how you're feeling.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("What did you do?"));
    expect(add).not.toHaveBeenCalled();
  });

  it("adds a valid check-in, closes and announces it", async () => {
    const user = userEvent.setup();
    render(<Host />);
    await user.type(screen.getByLabelText("What did you do?"), "Fixed bug");
    await user.click(screen.getByRole("checkbox", { name: "I'm blocked" }));
    await user.type(screen.getByLabelText("What's blocking you?"), "Waiting on review");
    await user.click(screen.getByRole("radio", { name: /great/i }));
    await user.click(screen.getByRole("button", { name: "Add my check-in" }));
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ person: "Sam", did: "Fixed bug", blocker: "Waiting on review", mood: 5 }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Check-in added");
  });
});
