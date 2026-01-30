import { type Metadata } from "next";
import { db } from "@/db";
import { needs, participations } from "@/db/schema";
import { getServerSession } from "@/lib/auth/get-session";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { MapPin, MessageCircle, Sparkles, Pencil, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import NeedActions from "@/components/need-actions";
import ResolveNeedButton from "./resolve-need-button";

export const metadata: Metadata = {
  title: "Mon espace - Dir-Khir",
};

export default async function MonEspacePage() {
  const session = await getServerSession();

  if (!session?.user) {
    // Le middleware redirige déjà, mais on garde une sécurité côté serveur
    return null;
  }

  const [myNeeds, myEngagements] = await Promise.all([
    db
      .select()
      .from(needs)
      .where(eq(needs.createdByUserId, session.user.id))
      .orderBy(needs.createdAt),
    db
      .select({
        participationId: participations.id,
        need: needs,
      })
      .from(participations)
      .innerJoin(needs, eq(participations.needId, needs.id))
      .where(eq(participations.userId, session.user.id))
      .orderBy(participations.createdAt),
  ]);

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Mon espace</h1>
        <p className="text-sm text-muted-foreground">
          Suivez vos besoins publiés et vos engagements solidaires.
        </p>
      </header>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Mes besoins créés</h2>
          <Link
            href="/proposer-un-besoin"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
            )}
          >
            Proposer un nouveau besoin
          </Link>
        </div>

        {myNeeds.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-6 text-sm text-muted-foreground">
            Vous n&apos;avez pas encore publié de besoin.{" "}
            <Link href="/proposer-un-besoin" className="font-medium text-primary">
              Créez votre premier appel à entraide.
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {myNeeds.map((need) => (
              <article
                key={need.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card/80 p-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{need.title}</h3>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                        need.status === "resolved"
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700",
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {need.status === "resolved" ? (
                          <CheckCircle className="size-3" />
                        ) : (
                          <AlertCircle className="size-3" />
                        )}
                        <span>{need.status === "resolved" ? "Résolu" : "Ouvert"}</span>
                      </span>
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {need.description}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
                      <MapPin className="size-3" />
                      <span>{need.city}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
                      <Sparkles className="size-3" />
                      <span>{need.category}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/besoin/${need.id}/modifier`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
                    )}
                  >
                    <Pencil className="mr-1 size-3.5" />
                    Modifier
                  </Link>
                  <NeedActions
                    needId={need.id}
                    isCreator
                    hasParticipated={false}
                    isResolved={need.status === "resolved"}
                    showEdit={false}
                  />
                  <ResolveNeedButton
                    needId={need.id}
                    initialStatus={need.status}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Mes engagements</h2>

        {myEngagements.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/40 px-6 py-6 text-sm text-muted-foreground">
            Vous n&apos;avez pas encore rejoint de besoin.{" "}
            <Link href="/" className="font-medium text-primary">
              Parcourez le fil d&apos;actions pour participer.
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {myEngagements.map(({ participationId, need }) => (
              <article
                key={participationId}
                className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card/80 p-4 shadow-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{need.title}</h3>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                        need.status === "resolved"
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700",
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        {need.status === "resolved" ? (
                          <CheckCircle className="size-3" />
                        ) : (
                          <AlertCircle className="size-3" />
                        )}
                        <span>{need.status === "resolved" ? "Résolu" : "Ouvert"}</span>
                      </span>
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {need.description}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
                      <MapPin className="size-3" />
                      <span>{need.city}</span>
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 text-right text-[11px] text-muted-foreground">
                  <span>Contact WhatsApp</span>
                  <Link
                    href={`https://wa.me/${need.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "border-emerald-200 text-emerald-700 hover:bg-emerald-50",
                    )}
                  >
                    <MessageCircle className="mr-1 size-3.5" />
                    Ouvrir WhatsApp
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

