import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeCheckIn } from "../../test/fixtures";
import { CheckInCard } from "./CheckInCard";

afterEach(cleanup);

describe("CheckInCard", () => {
  it("shows the Blocked badge and helpers", () => {
    render(
      <CheckInCard
        checkIn={makeCheckIn({ blocker: "CI down", helpers: ["Sam"] })}
        me={null}
        onHelp={vi.fn()}
      />,
    );
    expect(screen.getByText("Blocked")).toBeTruthy();
    expect(screen.getByText("Sam is helping")).toBeTruthy();
  });

  it("helping with a typed name calls onHelp", () => {
    const onHelp = vi.fn();
    render(
      <CheckInCard checkIn={makeCheckIn({ id: "x", blocker: "CI down" })} me={null} onHelp={onHelp} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "I can help" }));
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Pat" } });
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    expect(onHelp).toHaveBeenCalledWith("x", "Pat");
  });
});
