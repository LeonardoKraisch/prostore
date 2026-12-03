// query-string só é distribuído como ESM, que o ts-jest (CommonJS) não carrega;
// estas funções não o usam.
jest.mock("query-string", () => ({}));

import { formatCurrency, round2 } from "../lib/utils";

// Intl usa espaço não separável entre "R$" e o valor.
const brl = (s: string) => s.replace(/ /g, " ");

describe("formatCurrency (reais)", () => {
  test("formata número e texto em BRL", () => {
    expect(brl(formatCurrency(1234.5))).toBe("R$ 1.234,50");
    expect(brl(formatCurrency("89.9"))).toBe("R$ 89,90");
    expect(brl(formatCurrency(0))).toBe("R$ 0,00");
  });
  test("valor ausente não vira R$ 0,00 silenciosamente", () => {
    expect(formatCurrency(null)).toBe("NaN");
  });
});

describe("round2", () => {
  test("arredonda para centavos sem erro de ponto flutuante", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2("19.999")).toBe(20);
    expect(round2(0.1 + 0.2)).toBe(0.3);
  });
});
