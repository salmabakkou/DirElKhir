import { db } from "@/db";
import { participations, user } from "@/db/schema";
import { getServerSession } from "@/lib/auth/get-session";
import { getNeedsWithCounts, getActiveNeedsCount } from "@/app/(routes)/actions-needs";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { Flame, MapPin, Sparkles, Heart, Users, CheckCircle, AlertCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import NeedCardFooter from "./need-card-footer";

type HomeProps = {
  searchParams?: Promise<{
    city?: string;
    category?: string;
  }>;
};

const cityLabels: Record<string, string> = {
  casablanca: "Casablanca",
  agadir: "Agadir",
  marrakech: "Marrakech",
  rabat: "Rabat",
  fes: "Fès",
  tanger: "Tanger",
  autre: "Autre",
};

const categoryLabels: Record<string, string> = {
  nettoyage: "Nettoyage",
  aide_scolaire: "Aide scolaire",
  don_urgent: "Don urgent",
  autre: "Autre",
};

export default async function Home({ searchParams }: HomeProps) {
  const params = (await searchParams) ?? {};
  const cityFilter = params.city && cityLabels[params.city] ? params.city : undefined;
  const categoryFilter =
    params.category && categoryLabels[params.category]
      ? params.category
      : undefined;

  const session = await getServerSession();

  const needsWithCounts = await getNeedsWithCounts({
    city: cityFilter as
      | "casablanca"
      | "agadir"
      | "marrakech"
      | "rabat"
      | "fes"
      | "tanger"
      | "autre"
      | undefined,
    category: categoryFilter as
      | "nettoyage"
      | "aide_scolaire"
      | "don_urgent"
      | "autre"
      | undefined,
  });

  // Récupérer le nombre de besoins actifs pour les compteurs
  const activeNeedsCount = await getActiveNeedsCount();

  let userParticipations = new Set<string>();

  if (session?.user) {
    const rows = await db
      .select({ needId: participations.needId })
      .from(participations)
      .where(eq(participations.userId, session.user.id));

    userParticipations = new Set(rows.map((r) => r.needId));
  }

  // Récupérer les détails des bénévoles pour chaque besoin
  const needsWithVolunteers = await Promise.all(
    needsWithCounts.map(async ({ need }) => {
      const volunteerData = await db
        .select({
          id: user.id,
          name: user.name,
          email: user.email,
          gender: user.gender,
          createdAt: participations.createdAt,
        })
        .from(participations)
        .innerJoin(user, eq(participations.userId, user.id))
        .where(eq(participations.needId, need.id));

      const volunteers = volunteerData.map((volunteer, index) => ({
        id: volunteer.id,
        name: volunteer.name || `Bénévole ${index + 1}`,
        email: volunteer.email,
        city: "Non spécifiée", // La ville n'est pas dans le schéma user
        joinedAt: volunteer.createdAt.toISOString(),
        participatedIn: 1, // Simplifié pour l'instant
      }));

      return { need, volunteers, volunteersCount: volunteers.length };
    })
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-600/80 via-red-700/70 to-emerald-700/60 px-6 py-16 text-white shadow-2xl">
        {/* Image de fond marocaine */}
        <div 
          className="absolute inset-0 opacity-30 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/morocco.jpg')"
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/20 to-transparent"></div>
        
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Solidarité Marocaine · Entraide Locale
            </p>
            <h1 className="mt-3 text-3xl font-bold md:text-4xl lg:text-5xl leading-tight">
              L&apos;entraide de quartier,<br />
              <span className="text-emerald-200">de Tanger à Lagouira</span>
            </h1>
            <p className="mt-4 text-base md:text-lg text-emerald-50 leading-relaxed">
              Publiez un besoin réel, mobilisez vos voisins et commerçants,
              coordonnez l&apos;entraide dans votre ville. Ensemble, faisons la différence.
            </p>
          </div>
          <div className="flex flex-col items-start gap-4 text-sm md:items-end">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-sm px-4 py-2 text-xs font-medium">
              <Flame className="size-4 text-red-200" />
              <span>Plateforme pilote Dir-Khir</span>
            </div>
            <p className="text-emerald-100 font-medium">
              {activeNeedsCount} besoins ouverts en ce moment.
            </p>
            <div className="flex gap-3">
              <Link
                href="/proposer-un-besoin"
                className={cn(
                  buttonVariants({ variant: "default", size: "sm" }),
                  "bg-white text-emerald-800 hover:bg-emerald-50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 font-semibold px-6",
                )}
              >
                Proposer un besoin
              </Link>
              <Link
                href="/mon-espace"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "border-white/60 bg-transparent text-white hover:bg-white/10 backdrop-blur-sm font-semibold px-6",
                )}
              >
                Mon espace
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <form className="grid gap-4 rounded-2xl border border-border bg-white p-6 shadow-lg md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <label htmlFor="city" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <MapPin className="size-4 text-red-500" />
              Ville
            </label>
            <select
              id="city"
              name="city"
              defaultValue={cityFilter ?? ""}
              className="h-10 rounded-lg border border-gray-200 bg-white px-4 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:border-red-300 transition-all duration-200"
            >
              <option value="">Toutes les villes</option>
              {Object.entries(cityLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor="category"
              className="text-sm font-semibold text-gray-700 flex items-center gap-2"
            >
              <Sparkles className="size-4 text-emerald-500" />
              Catégorie
            </label>
            <select
              id="category"
              name="category"
              defaultValue={categoryFilter ?? ""}
              className="h-10 rounded-lg border border-gray-200 bg-white px-4 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:border-red-300 transition-all duration-200"
            >
              <option value="">Toutes les catégories</option>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end justify-start md:justify-end">
            <button
              type="submit"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "w-full md:w-auto bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 rounded-lg px-6 py-2.5",
              )}
            >
              Filtrer les besoins
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="size-8 rounded-full bg-red-500 flex items-center justify-center">
                <Heart className="size-4 text-white" />
              </div>
              Besoins près de chez vous
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Chaque carte représente un besoin réel publié par un citoyen marocain.
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">{activeNeedsCount}</div>
            <div className="text-sm text-gray-600">besoins actifs</div>
          </div>
        </div>

        {needsWithVolunteers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-8 py-16 text-center">
            <div className="size-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <Sparkles className="size-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Aucun besoin publié pour le moment
            </h3>
            <p className="text-gray-600 mb-6 max-w-md">
              Soyez le premier à proposer un besoin dans votre quartier et mobilisez la solidarité marocaine !
            </p>
            <Link
              href="/proposer-un-besoin"
              className={cn(
                buttonVariants({ variant: "default" }),
                "bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 rounded-lg px-6 py-3",
              )}
            >
              Proposer un besoin
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 auto-rows-fr">
            {needsWithVolunteers.map(({ need, volunteers, volunteersCount }) => {
              const isResolved = need.status === "resolved";
              const hasParticipated = userParticipations.has(need.id);
              const isCreator = session?.user?.id === need.createdByUserId;
              const isAuthenticated = Boolean(session?.user);

              return (
                <article
                  key={need.id}
                  className="group flex h-full min-h-[320px] flex-col justify-between rounded-xl border border-border bg-card/80 p-5 shadow-xs hover:shadow-lg transition-all duration-300 hover:scale-[1.02] hover:border-red-200/50"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-gray-900 group-hover:text-red-700 transition-colors">
                        {need.title}
                      </h3>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-all duration-300",
                          isResolved
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200",
                        )}
                      >
                        <span className="text-xs">
                          {isResolved ? (
                            <div className="flex items-center gap-1">
                              <CheckCircle className="size-3" />
                              Résolu
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <AlertCircle className="size-3" />
                              Ouvert
                            </div>
                          )}
                        </span>
                      </span>
                    </div>
                    
                    <p className="line-clamp-3 text-sm text-gray-600 leading-relaxed">
                      {need.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 border border-gray-200">
                        <MapPin className="size-3 text-red-500" />
                        <span className="font-medium">{cityLabels[need.city] ?? need.city}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 border border-gray-200">
                        <Sparkles className="size-3 text-emerald-500" />
                        <span className="font-medium">{categoryLabels[need.category] ?? need.category}</span>
                      </span>
                      {need.urgency && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 border border-red-200">
                          <AlertCircle className="size-3 text-red-700" />
                          <span className="font-medium text-red-700">Urgent</span>
                        </span>
                      )}
                    </div>

                    {need.createdAt && (
                      <div className="text-xs text-gray-400">
                        Publié le {new Date(need.createdAt).toLocaleDateString('fr-FR', { 
                          day: 'numeric', 
                          month: 'short', 
                          year: 'numeric' 
                        })}
                      </div>
                    )}
                  </div>

                  <NeedCardFooter
                    needId={need.id}
                    whatsappNumber={need.whatsappNumber}
                    initialVolunteers={volunteersCount}
                    maxParticipants={need.maxParticipants}
                    isAuthenticated={isAuthenticated}
                    disabled={isResolved}
                    hasParticipatedInitially={hasParticipated}
                    isCreator={isCreator}
                    isResolved={isResolved}
                    volunteers={volunteers}
                  />
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
