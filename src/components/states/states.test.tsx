import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState } from "./EmptyState";
import { NotFound } from "./NotFound";
import { StorageError } from "./StorageError";

afterEach(cleanup);

describe("states", () => {
  it("NotFound calls onHome", () => {
    const onHome = vi.fn();
    render(<NotFound onHome={onHome} />);
    fireEvent.click(screen.getByRole("button", { name: /today's board/i }));
    expect(onHome).toHaveBeenCalledOnce();
  });

  it("StorageError corrupt calls onReset", () => {
    const onReset = vi.fn();
    render(<StorageError error="corrupt" onReset={onReset} />);
    fireEvent.click(screen.getByRole("button", { name: "Start fresh with sample data" }));
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("StorageError unavailable mentions private browsing", () => {
    render(<StorageError error="unavailable" onReset={() => {}} />);
    expect(screen.getByText(/private browsing/i)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("EmptyState renders its action", () => {
    const onClick = vi.fn();
    render(<EmptyState title="Nothing yet" body="Add one." action={<button onClick={onClick}>Add</button>} />);
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
  });
});
