import { type Metadata } from "next";
import Link from "next/link";
import SignUpForm from "../signup/form";

export const metadata: Metadata = {
  title: "Créer un compte - Dir-Khir",
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center">
      <div className="flex w-full flex-col rounded-2xl border border-foreground/10 bg-card/80 px-8 py-6 shadow-sm md:w-96">
        <h1 className="text-xl font-semibold">Créer un compte</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rejoignez la communauté qui fait avancer l&apos;entraide locale.
        </p>
        <SignUpForm />
        <div className="mt-2 flex items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Déjà inscrit ?</span>
          <Link href="/login" className="font-semibold text-primary">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}

