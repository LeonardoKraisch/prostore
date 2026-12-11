import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import qs from "query-string";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function convertToPlainObject<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}

export function formatNumberWithDecimalPlaces(num: number): string {
  const [int, decimal] = num.toString().split(".");
  return decimal ? `${int}.${decimal.padEnd(2, "0")}` : `${int}.00`;
}

//eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatError(error: any) {
  if (error.name === "ZodError") {
    const fieldErrors = Object.keys(error.issues).map(
      (field) => error.issues[field].message,
    );
    return fieldErrors.join(". ");
  } else if (
    error.name === "PrismaClientKnownRequestError" &&
    error.code === "P2002"
  ) {
    let fieldName = "Field";
    const match = error.message.match(/fields:\s*\(([^)]+)\)/);

    if (match) {
      // Pega o valor encontrado dentro dos parênteses e limpa crases e aspas
      fieldName = match[1].replace(/[`'"]/g, "");
    }
    return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} already exists.`;
  } else if (
    typeof error?.name === "string" &&
    error.name.startsWith("PrismaClient")
  ) {
    // Erros do banco podem expor nomes de tabelas e consultas.
    console.error(error);
    return "Something went wrong. Please try again.";
  } else {
    return typeof error?.message === "string"
      ? error.message
      : "Something went wrong. Please try again.";
  }
}

export function round2(value: number | string) {
  if (typeof value === "number") {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  } else if (typeof value === "string") {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  } else {
    throw new Error("Value is not a number or string");
  }
}

const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});

export function formatCurrency(value: number | string | null) {
  if (typeof value === "number") {
    return CURRENCY_FORMATTER.format(value);
  } else if (typeof value === "string") {
    return CURRENCY_FORMATTER.format(Number(value));
  } else {
    return "NaN";
  }
}

const NUMBER_FORMATTER = new Intl.NumberFormat("en-US");

export function formatNumber(value: number) {
  return NUMBER_FORMATTER.format(value);
}

export function formatId(id: string) {
  return `..${id.substring(id.length - 6)}`;
}

/** Datas no formato do idioma da tela (en-US por padrão). */
export const formatDateTime = (dateString: Date, locale: "en" | "pt" = "en") => {
  const tag = locale === "pt" ? "pt-BR" : "en-US";
  // Fuso fixo da loja: servidor (UTC na Vercel) e navegador mostram a mesma hora.
  const timeZone = "America/Sao_Paulo";
  const dateTimeOptions: Intl.DateTimeFormatOptions = {
    month: "short", // abbreviated month name (e.g., 'Oct')
    year: "numeric", // abbreviated month name (e.g., 'Oct')
    day: "numeric", // numeric day of the month (e.g., '25')
    hour: "numeric", // numeric hour (e.g., '8')
    minute: "numeric", // numeric minute (e.g., '30')
    hour12: locale === "en",
    timeZone,
  };
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: "short", // abbreviated weekday name (e.g., 'Mon')
    month: "short", // abbreviated month name (e.g., 'Oct')
    year: "numeric", // numeric year (e.g., '2023')
    day: "numeric", // numeric day of the month (e.g., '25')
    timeZone,
  };
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: "numeric", // numeric hour (e.g., '8')
    minute: "numeric", // numeric minute (e.g., '30')
    hour12: locale === "en",
    timeZone,
  };
  const formattedDateTime: string = new Date(dateString).toLocaleString(
    tag,
    dateTimeOptions,
  );
  const formattedDate: string = new Date(dateString).toLocaleString(
    tag,
    dateOptions,
  );
  const formattedTime: string = new Date(dateString).toLocaleString(
    tag,
    timeOptions,
  );
  return {
    dateTime: formattedDateTime,
    dateOnly: formattedDate,
    timeOnly: formattedTime,
  };
};

export function formUrlQuery({
  params,
  key,
  value,
}: {
  params: string;
  key: string;
  value: string | null;
}) {
  const query = qs.parse(params);
  query[key] = value;

  return qs.stringifyUrl(
    { url: window.location.pathname, query },
    { skipNull: true },
  );
}
