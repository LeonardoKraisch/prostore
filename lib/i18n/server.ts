import "server-only";
import { cookies, headers } from "next/headers";
import { isLocale, localeFromAcceptLanguage, type Locale } from "./config";
import { en, pt, type Dictionary } from "./dictionaries";
import { translateMessage } from "./messages";

/** Idioma da requisição: cookie escolhido pelo visitante, senão o idioma do navegador. */
export async function getLocale(): Promise<Locale> {
  const cookie = (await cookies()).get("lang")?.value;
  if (isLocale(cookie)) return cookie;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}

export const dictionaryFor = (locale: Locale): Dictionary => (locale === "pt" ? pt : en);

export async function getT(): Promise<Dictionary> {
  return dictionaryFor(await getLocale());
}

/** Mensagem de server action no idioma de quem pediu. */
export async function tr(message: string): Promise<string> {
  return translateMessage(await getLocale(), message);
}

/** Título de página traduzido: `export const generateMetadata = pageTitle("cart");` */
export const pageTitle =
  (key: keyof Dictionary["meta"]) =>
  async (): Promise<{ title: string }> => ({ title: (await getT()).meta[key] });
