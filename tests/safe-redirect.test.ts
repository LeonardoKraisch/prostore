import { safeCallbackUrl } from "../lib/safe-redirect";

/**
 * O callbackUrl vem da URL de login (?callbackUrl=...). Sem esta checagem, um link
 * de login legítimo poderia levar o usuário, já autenticado, para um site de phishing.
 */
describe("safeCallbackUrl", () => {
  test.each([
    ["/", "/"],
    ["/cart", "/cart"],
    ["/order/123?tab=items#pay", "/order/123?tab=items#pay"],
  ])("aceita caminho interno %s", (input, expected) => {
    expect(safeCallbackUrl(input)).toBe(expected);
  });

  test.each([
    ["https://evil.example"],
    ["//evil.example"],
    ["/\\evil.example"],
    ["javascript:alert(1)"],
    ["evil.example/cart"],
    [""],
    [null],
    [undefined],
  ])("bloqueia %p e manda para a página inicial", (input) => {
    expect(safeCallbackUrl(input as string | null | undefined)).toBe("/");
  });
});
