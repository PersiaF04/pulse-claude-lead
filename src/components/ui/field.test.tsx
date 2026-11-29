import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Field } from "./field";
import { Input } from "./input";

afterEach(cleanup);

it("associates the label with the control", () => {
  render(<Field label="Name"><Input /></Field>);
  expect(screen.getByLabelText("Name")).toBeTruthy();
});

it("marks the control invalid and described by the error", () => {
  render(<Field label="Name" hint="Your name" error="Required"><Input /></Field>);
  const input = screen.getByLabelText("Name");
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const ids = input.getAttribute("aria-describedby")?.split(" ") ?? [];
  const texts = ids.map((i) => document.getElementById(i)?.textContent);
  expect(texts).toEqual(["Your name", "Required"]);
});
