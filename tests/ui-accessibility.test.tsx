// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import GlobalError from "@/app/error";
import NotFound from "@/app/not-found";

afterEach(() => {
  cleanup();
});

describe("UI Primitives & Accessibility Boundaries", () => {
  it("defaults Button type to 'button' to prevent accidental form submissions", () => {
    render(<Button>Verify Skill</Button>);
    const btn = screen.getByRole("button", { name: "Verify Skill" });
    expect(btn.getAttribute("type")).toBe("button");
  });

  it("allows explicit submit Button type when inside forms", () => {
    render(<Button type="submit">Submit Appeal</Button>);
    const btn = screen.getByRole("button", { name: "Submit Appeal" });
    expect(btn.getAttribute("type")).toBe("submit");
  });

  it("renders semantic status Badge content cleanly", () => {
    render(<Badge variant="verified">Verified · Defended</Badge>);
    expect(screen.getByText("Verified · Defended")).toBeTruthy();
  });

  it("renders accessible GlobalError recovery landmark and invokes reset handler", () => {
    const resetSpy = vi.fn();
    render(
      <GlobalError
        error={Object.assign(new Error("Synthetic failure"), { digest: "err-42" })}
        reset={resetSpy}
      />
    );
    expect(screen.getByRole("main").id).toBe("main-content");
    expect(screen.getByRole("heading", { name: /Something went wrong/i })).toBeTruthy();
    expect(screen.getByText(/err-42/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Try again/i }));
    expect(resetSpy).toHaveBeenCalledTimes(1);
  });

  it("renders accessible 404 NotFound landmark with Home and Sample Passport links", () => {
    render(<NotFound />);
    expect(screen.getByRole("main").id).toBe("main-content");
    expect(screen.getByRole("link", { name: /OrbitBridge Home/i }).getAttribute("href")).toBe("/");
    expect(
      screen.getByRole("link", { name: /Sample Passport/i }).getAttribute("href")
    ).toBe("/passport/aarav-sharma");
  });
});
