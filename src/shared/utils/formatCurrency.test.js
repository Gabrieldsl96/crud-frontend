import { describe, it, expect } from "vitest";
import { formatCurrency } from "./formatCurrency";

describe("formatCurrency", () => {
  it("deve formatar valor inteiro em BRL", () => {
    expect(formatCurrency(1000)).toMatch(/1\.000/);
  });

  it("deve formatar valor decimal em BRL", () => {
    expect(formatCurrency(1200.5)).toMatch(/1\.200/);
  });

  it("deve retornar '—' para null", () => {
    expect(formatCurrency(null)).toBe("—");
  });

  it("deve retornar '—' para undefined", () => {
    expect(formatCurrency(undefined)).toBe("—");
  });

  it("deve formatar zero corretamente", () => {
    expect(formatCurrency(0)).toMatch(/0/);
  });

  it("deve formatar valor negativo", () => {
    const result = formatCurrency(-500);
    expect(result).toMatch(/500/);
  });
});
