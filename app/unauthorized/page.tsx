import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).meta.unauthorized };
}

export default async function UnauthorizedPage() {
  const t = await getT();
  return (
    <div className="container mx-auto flex h-[calc(100vh-200px)] flex-col items-center justify-center space-y-4">
      <h1 className="h1-bold text-4xl">{t.unauthorized.title}</h1>
      <p className="text-muted-foreground">
        {t.unauthorized.text}
      </p>
      <Button asChild>
        <Link href="/">{t.unauthorized.home}</Link>
      </Button>
    </div>
  );
}
