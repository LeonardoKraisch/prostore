"use client";

import { createContext, useContext } from "react";
import type { Locale } from "./config";
import { en, pt, type Dictionary } from "./dictionaries";

const LocaleContext = createContext<Locale>("en");

/** Só o código do idioma atravessa a fronteira servidor/cliente; os dicionários já estão no bundle. */
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
export const useT = (): Dictionary => (useLocale() === "pt" ? pt : en);
