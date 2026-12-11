import type { Metadata } from "next";
import localFont from "next/font/local";
import { Bricolage_Grotesque } from "next/font/google";
import "../assets/styles/globals.css";
import { APP_NAME, SERVER_URL } from "@/lib/constants";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/toaster";
import DemoBanner from "@/components/shared/demo-banner";
import { getLocale, getT } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/client";

const inter = localFont({
  src: [
    { path: "../public/fonts/inter/Inter-Regular.woff2", weight: "400" },
    { path: "../public/fonts/inter/Inter-Medium.woff2", weight: "500" },
    { path: "../public/fonts/inter/Inter-SemiBold.woff2", weight: "600" },
    { path: "../public/fonts/inter/Inter-Bold.woff2", weight: "700" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
  title: {
    template: `%s | ${APP_NAME}`,
    default: APP_NAME,
  },
  description: t.meta.description,
  metadataBase: new URL(SERVER_URL),
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: APP_NAME,
    description: t.meta.description,
    url: SERVER_URL,
  },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} suppressHydrationWarning>
      <body className={`${inter.variable} ${display.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider locale={locale}>
            <DemoBanner />
            {children}
            <Toaster />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
