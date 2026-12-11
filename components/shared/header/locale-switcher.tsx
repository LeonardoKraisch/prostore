"use client";

import { useTransition } from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/lib/i18n/actions";
import type { Locale } from "@/lib/i18n/config";

/** Alterna PT/EN. O botão mostra o idioma para o qual vai trocar. */
const LocaleSwitcher = ({ locale }: { locale: Locale }) => {
  const [pending, startTransition] = useTransition();
  const next: Locale = locale === "pt" ? "en" : "pt";
  const label = next === "pt" ? "Ver em português" : "View in English";

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      aria-label={label}
      title={label}
      lang={next === "pt" ? "pt-BR" : "en"}
      onClick={() => startTransition(() => setLocale(next))}
      className="gap-1.5 font-semibold"
    >
      <Languages className="size-4" aria-hidden />
      {next.toUpperCase()}
    </Button>
  );
};

export default LocaleSwitcher;
