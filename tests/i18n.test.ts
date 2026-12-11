import { readFileSync } from "node:fs";
import { join } from "node:path";
import { en, pt, fmt } from "@/lib/i18n/dictionaries";
import { localeFromAcceptLanguage, isLocale } from "@/lib/i18n/config";
import { translateMessage, KNOWN_MESSAGES } from "@/lib/i18n/messages";

type Tree = { [k: string]: unknown };

/** Lista "caminho → texto" de todas as folhas do dicionário. */
function leaves(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  if (Array.isArray(node)) return node.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  return Object.entries(node as Tree).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

describe("dicionários", () => {
  const enLeaves = new Map(leaves({ ...en, categories: {} }));
  const ptLeaves = new Map(leaves({ ...pt, categories: {} }));

  it("têm exatamente as mesmas chaves", () => {
    expect([...ptLeaves.keys()].sort()).toEqual([...enLeaves.keys()].sort());
  });

  it("nenhum texto vazio", () => {
    for (const [key, value] of [...enLeaves, ...ptLeaves]) {
      expect(`${key}: ${value.trim()}`).not.toBe(`${key}: `);
    }
  });

  it("usam as mesmas variáveis {x} nos dois idiomas", () => {
    for (const [key, value] of enLeaves) {
      expect(`${key} ${placeholders(ptLeaves.get(key)!)}`).toBe(`${key} ${placeholders(value)}`);
    }
  });

  it("traduzem as categorias do banco", () => {
    expect(pt.categories.Shirts).toBe("Camisas");
    expect(en.categories.Shirts).toBeUndefined();
  });
});

describe("fmt", () => {
  it("preenche variáveis e mantém as desconhecidas", () => {
    expect(fmt("Pedido {id} de {x}", { id: "..abc123" })).toBe("Pedido ..abc123 de {x}");
  });
});

describe("idioma do navegador", () => {
  it.each([
    ["pt-BR,pt;q=0.9,en;q=0.8", "pt"],
    ["en-US,en;q=0.9", "en"],
    ["fr-FR,pt;q=0.5", "pt"],
    ["de-DE", "en"],
    ["", "en"],
    [null, "en"],
    ["en;q=0.2,pt;q=0.9", "pt"],
  ])("%s → %s", (header, expected) => {
    expect(localeFromAcceptLanguage(header)).toBe(expected);
  });

  it("só aceita os idiomas da loja", () => {
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("es")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe("mensagens do servidor e das validações", () => {
  it("toda mensagem de lib/validators.ts tem tradução", () => {
    const source = readFileSync(join(__dirname, "..", "lib", "validators.ts"), "utf8");
    const messages = [...source.matchAll(/"([A-Z][^"]{3,})"/g)].map((m) => m[1]);
    expect(messages.length).toBeGreaterThan(20);
    for (const message of messages) expect(KNOWN_MESSAGES).toContain(message);
  });

  it("traduz mensagens exatas, padrões e listas do zod", () => {
    expect(translateMessage("pt", "Invalid email or password")).toBe("E-mail ou senha inválidos");
    expect(translateMessage("pt", "Oxford Azul added to cart")).toBe("Oxford Azul adicionado ao carrinho");
    expect(translateMessage("pt", "Email already exists.")).toBe("Este e-mail já está cadastrado.");
    expect(translateMessage("pt", "Invalid email address. Passwords do not match")).toBe(
      "E-mail inválido. As senhas não conferem",
    );
  });

  it("em inglês e para mensagens desconhecidas, devolve o original", () => {
    expect(translateMessage("en", "Invalid email or password")).toBe("Invalid email or password");
    expect(translateMessage("pt", "Card declined by issuer")).toBe("Card declined by issuer");
  });
});
