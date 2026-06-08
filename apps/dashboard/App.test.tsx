import { describe, it, expect } from "vitest";
import { tokens } from "../../packages/shared/src/tokens";

describe("Dashboard Frontend Design System", () => {
  it("should have all required colors in design tokens", () => {
    // Assert colors exist
    expect(tokens.colors.brand.primary).toBe("#f97316");
    expect(tokens.colors.bg.default).toBe("#090d16");
    expect(tokens.colors.bg.surface).toBe("#121b2d");
    
    // Assert semantic status colors exist
    expect(tokens.colors.status.pending.text).toBe("#fbbf24");
    expect(tokens.colors.status.completed.text).toBe("#34d399");
    expect(tokens.colors.status.cancelled.text).toBe("#f87171");
  });

  it("should have standard typography scales", () => {
    expect(tokens.typography.size.sm).toBe(14);
    expect(tokens.typography.size.md).toBe(16);
    expect(tokens.typography.size.lg).toBe(18);
  });

  it("should have layout spacing rules defined", () => {
    expect(tokens.spacing.xs).toBe(4);
    expect(tokens.spacing.sm).toBe(8);
    expect(tokens.spacing.md).toBe(12);
    expect(tokens.spacing.lg).toBe(16);
    expect(tokens.spacing.xl).toBe(24);
  });
});
