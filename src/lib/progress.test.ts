import { describe, expect, it } from "vitest";
import { liveProgress } from "./progress";

const states = (finished: Parameters<typeof liveProgress>[0]) =>
  liveProgress(finished).steps.map((s) => s.state);

describe("liveProgress", () => {
  it("starts with our checks and Google's test running at once", () => {
    expect(states([])).toEqual(["running", "running", "waiting"]);
    expect(liveProgress([]).percent).toBe(0);
  });

  it("shows Google finishing first when it does", () => {
    expect(states(["google"])).toEqual(["running", "done", "waiting"]);
    expect(liveProgress(["google"]).percent).toBe(33);
  });

  it("puts the report together once both parts are done", () => {
    expect(states(["our-checks", "google"])).toEqual([
      "done",
      "done",
      "running",
    ]);
    expect(liveProgress(["our-checks", "google"]).percent).toBe(67);
  });
});
