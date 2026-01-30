import { type Metadata } from "next";
import CreateNeedForm from "./form";

export const metadata: Metadata = {
  title: "Proposer un besoin - Dir-Khir",
};

export default function ProposerUnBesoinPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">
          Proposer un besoin d&apos;entraide
        </h1>
        <p className="text-sm text-muted-foreground">
          Décrivez un besoin réel de votre quartier : collecte, aide scolaire,
          don urgent... Plus c&apos;est précis, plus la communauté pourra agir
          efficacement.
        </p>
      </header>

      <CreateNeedForm />
    </div>
  );
}

