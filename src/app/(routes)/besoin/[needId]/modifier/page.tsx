import { type Metadata } from "next";
import { db } from "@/db";
import { needs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getServerSession } from "@/lib/auth/get-session";
import { redirect } from "next/navigation";
import EditNeedForm from "./form";

export const metadata: Metadata = {
  title: "Modifier un besoin - Dir-Khir",
};

export default async function ModifierBesoinPage({
  params,
}: {
  params: Promise<{ needId?: string }>;
}) {
  const session = await getServerSession();

  const { needId } = await params;

  if (!session?.user) {
    redirect("/login");
  }

  if (!needId) {
    redirect("/");
  }

  const [need] = await db
    .select()
    .from(needs)
    .where(eq(needs.id, needId));

  if (!need) {
    redirect("/");
  }

  if (need.createdByUserId !== session.user.id) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Modifier le besoin</h1>
        <p className="text-sm text-muted-foreground">
          Mettez à jour les informations de votre besoin.
        </p>
      </header>

      <EditNeedForm
        needId={need.id}
        initialValues={{
          title: need.title,
          description: need.description,
          city: need.city,
          category: need.category,
          whatsappNumber: need.whatsappNumber,
          maxParticipants: need.maxParticipants,
        }}
      />
    </div>
  );
}
