import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildReport } from "@/lib/audit/build-report";
import { dailyLimitFor } from "@/lib/rate-limit/limiters";
import { POST } from "./route";

vi.mock("@/lib/rate-limit/limiters", () => ({ dailyLimitFor: vi.fn() }));
vi.mock("@/lib/audit/build-report", () => ({ buildReport: vi.fn() }));

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;

function post(body: unknown) {
  return new Request("https://sitecheckup.test/api/audit", {
    method: "POST",
    headers: {
      origin: "https://sitecheckup.test",
      host: "sitecheckup.test",
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/audit daily limit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ now: NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("doesn't count a request it can't run", async () => {
    const response = await POST(post({ site: "" }));
    expect(response.status).toBe(400);
    expect(dailyLimitFor).not.toHaveBeenCalled();
  });

  it("refuses with our words and when to retry once the day's checks are used", async () => {
    vi.mocked(dailyLimitFor).mockResolvedValue({
      allowed: false,
      scope: "visitor",
      reset: NOW + 6 * HOUR,
    });

    const response = await POST(
      post({ site: "example.com", type: "home-services" }),
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe(String(6 * 3600));
    expect(await response.json()).toEqual({
      type: "error",
      message:
        "You’ve used today’s 10 free checks. You can run more in about 6 hours.",
    });
    expect(buildReport).not.toHaveBeenCalled();
  });

  it("refuses for a minute when the limit can't be checked", async () => {
    vi.mocked(dailyLimitFor).mockResolvedValue({
      allowed: false,
      scope: "unavailable",
    });

    const response = await POST(
      post({ site: "example.com", type: "home-services" }),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(await response.json()).toEqual({
      type: "error",
      message:
        "Checks are paused for a moment. Please try again in a few minutes.",
    });
    expect(buildReport).not.toHaveBeenCalled();
  });
});
