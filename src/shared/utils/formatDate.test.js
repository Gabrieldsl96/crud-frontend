import { describe, it, expect } from "vitest";
import { formatDate, formatDateTime } from "./formatDate";

describe("formatDate", () => {
  it("deve formatar data ISO para formato brasileiro", () => {
    const result = formatDate("2026-03-10T14:00:00.000Z");
    expect(result).toMatch(/10\/03\/2026/);
  });

  it("deve retornar '—' para valor nulo", () => {
    expect(formatDate(null)).toBe("—");
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate("")).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("deve retornar string com data e hora", () => {
    const result = formatDateTime("2026-03-10T14:00:00.000Z");
    expect(result).toContain("2026");
    expect(result).toBeTruthy();
  });

  it("deve retornar '—' para valor nulo", () => {
    expect(formatDateTime(null)).toBe("—");
  });
});
