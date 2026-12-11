import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/constants";
import CredentialsSignInForm from "./credentials-signin-form";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { pageTitle } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/dictionaries";

export const generateMetadata = pageTitle("signIn");

const SignInPage = async (props: {
  searchParams: Promise<{
    callbackUrl: string;
  }>;
}) => {
  const { callbackUrl } = await props.searchParams;
  const session = await auth();
  const t = await getT();
  if (session) {
    return redirect(safeCallbackUrl(callbackUrl));
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="py-6">
        <CardHeader className="space-y-4">
          <Link href="/" className="flex-center">
            <Image
              src="/images/logo.svg"
              alt={fmt(t.auth.logo, { app: APP_NAME })}
              priority={true}
              width={100}
              height={100}
            />
          </Link>
          <CardTitle className="text-center">{t.auth.signIn}</CardTitle>
          <CardDescription className="text-center">
            {t.auth.signInText}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <CredentialsSignInForm />
        </CardContent>
      </Card>
    </div>
  );
};

export default SignInPage;
