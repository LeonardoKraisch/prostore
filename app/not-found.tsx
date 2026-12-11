"use client";
import { APP_NAME } from "@/lib/constants";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/dictionaries";

const NotFoundPage = () => {
  const t = useT();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Image
        src="/images/logo.svg"
        alt={fmt(t.auth.logo, { app: APP_NAME })}
        width={48}
        height={48}
        priority={true}
      />
      <div className="p-6 w-1/3 rounded-lg shadow-md text-center">
        <h1 className="text-3xl font-bold mb-4">{t.notFound.title}</h1>
        <p className="text-destructive">
          {t.notFound.text}
        </p>
        <Button
          variant="outline"
          className="mt-4 ml-2"
          onClick={() => (window.location.href = "/")}
        >
          {t.notFound.back}
        </Button>
      </div>
    </div>
  );
};

export default NotFoundPage;
