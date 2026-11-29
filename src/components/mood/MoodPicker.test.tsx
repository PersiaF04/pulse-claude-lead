import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { Mood } from "../../lib/types";
import { MoodPicker } from "./MoodPicker";

afterEach(cleanup);

function Harness() {
  const [v, setV] = useState<Mood | null>(null);
  return <MoodPicker value={v} onChange={setV} />;
}

describe("MoodPicker", () => {
  it("arrow keys change selection and aria-checked follows", () => {
    render(<Harness />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(5);
    fireEvent.click(radios[2]);
    expect(radios[2].getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(radios[2], { key: "ArrowRight" });
    expect(radios[3].getAttribute("aria-checked")).toBe("true");
    expect(radios[2].getAttribute("aria-checked")).toBe("false");
    expect(radios[3].tabIndex).toBe(0);
    fireEvent.keyDown(radios[3], { key: "ArrowLeft" });
    expect(radios[2].getAttribute("aria-checked")).toBe("true");
  });
});
