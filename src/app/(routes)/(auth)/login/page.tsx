import { type Metadata } from "next";
import Link from "next/link";
import SignInForm from "../signin/form";

export const metadata: Metadata = {
  title: "Se connecter - Dir-Khir",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center">
      <div className="flex w-full flex-col rounded-2xl border border-foreground/10 bg-card/80 px-8 py-6 shadow-sm md:w-96">
        <h1 className="text-xl font-semibold">Se connecter</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Accédez à la plateforme d&apos;entraide de proximité.
        </p>
        <SignInForm />
        <div className="mt-2 flex items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Pas encore de compte ?</span>
          <Link href="/register" className="font-semibold text-primary">
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
}

