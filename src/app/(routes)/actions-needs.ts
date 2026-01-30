"use server";

import { db } from "@/db";
import { needs, participations } from "@/db/schema";
import { getServerSession } from "@/lib/auth/get-session";
import { and, count, eq } from "drizzle-orm";
import {
  type CategoryValue,
  type CityValue,
  type CreateNeedInput,
  type MarkResolvedInput,
  type ParticipateInput,
  createNeedSchema,
  markResolvedSchema,
  participateSchema,
} from "@/app/(routes)/needs-validation";

type ActionResult = {
  success: boolean;
  message?: string;
};

export async function createNeed(values: CreateNeedInput): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const parsed = createNeedSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides",
    };
  }

  await db.insert(needs).values({
    title: parsed.data.title,
    description: parsed.data.description,
    city: parsed.data.city,
    category: parsed.data.category,
    whatsappNumber: parsed.data.whatsappNumber,
    maxParticipants: parsed.data.maxParticipants ?? null,
    createdByUserId: session.user.id,
  });

  return {
    success: true,
    message: "Besoin publié avec succès.",
  };
}

export async function participateInNeed(
  values: ParticipateInput,
): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const parsed = participateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides",
    };
  }

  const [existingNeed] = await db
    .select()
    .from(needs)
    .where(eq(needs.id, parsed.data.needId));

  if (!existingNeed || existingNeed.status === "resolved") {
    return { success: false, message: "Ce besoin n'est plus disponible." };
  }

  // Vérifier la limite de participants
  if (existingNeed.maxParticipants !== null) {
    const countResult = await db
      .select({ count: count() })
      .from(participations)
      .where(eq(participations.needId, parsed.data.needId));

    const currentCount = Number(countResult[0]?.count ?? 0);

    if (currentCount >= existingNeed.maxParticipants) {
      return {
        success: false,
        message: `Le nombre maximum de participants (${existingNeed.maxParticipants}) est atteint.`,
      };
    }
  }

  try {
    await db.insert(participations).values({
      needId: parsed.data.needId,
      userId: session.user.id,
    });
  } catch (error) {
    // Unique violation -> l'utilisateur participe déjà
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      return {
        success: false,
        message: "Vous participez déjà à ce besoin.",
      };
    }

    throw error;
  }

  return {
    success: true,
    message: "Merci pour votre participation !",
  };
}

export async function markNeedAsResolved(
  values: MarkResolvedInput,
): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const parsed = markResolvedSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides",
    };
  }

  const [targetNeed] = await db
    .select()
    .from(needs)
    .where(
      and(
        eq(needs.id, parsed.data.needId),
        eq(needs.createdByUserId, session.user.id),
      ),
    );

  if (!targetNeed) {
    return {
      success: false,
      message: "Vous ne pouvez modifier que vos propres besoins.",
    };
  }

  if (targetNeed.status === "resolved") {
    return { success: true, message: "Ce besoin est déjà marqué comme résolu." };
  }

  await db
    .update(needs)
    .set({ status: "resolved" })
    .where(eq(needs.id, parsed.data.needId));

  return {
    success: true,
    message: "Besoin marqué comme résolu.",
  };
}

export async function getNeedsWithCounts(filters?: {
  city?: CityValue;
  category?: CategoryValue;
}) {
  const whereClauses = [];

  if (filters?.city) {
    whereClauses.push(eq(needs.city, filters.city));
  }

  if (filters?.category) {
    whereClauses.push(eq(needs.category, filters.category));
  }

  const where =
    whereClauses.length === 0
      ? undefined
      : whereClauses.length === 1
        ? whereClauses[0]
        : and(...whereClauses);

  const rows = await db
    .select({
      need: needs,
      volunteersCount: count(participations.id),
    })
    .from(needs)
    .leftJoin(participations, eq(participations.needId, needs.id))
    .where(where)
    .groupBy(needs.id)
    .orderBy(needs.createdAt);

  // Convertir BigInt en Number pour éviter les problèmes de type
  return rows.map((row) => ({
    ...row,
    volunteersCount: Number(row.volunteersCount),
  }));
}

export async function getActiveNeedsCount() {
  const [result] = await db
    .select({ count: count() })
    .from(needs)
    .where(eq(needs.status, "open"));

  return Number(result.count);
}

export async function updateNeed(
  values: CreateNeedInput & { needId: string }
): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const { needId, ...payload } = values;
  const parsed = createNeedSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Données invalides",
    };
  }

  const [existingNeed] = await db
    .select()
    .from(needs)
    .where(
      and(
        eq(needs.id, needId),
        eq(needs.createdByUserId, session.user.id),
      ),
    );

  if (!existingNeed) {
    return {
      success: false,
      message: "Vous ne pouvez modifier que vos propres besoins.",
    };
  }

  if (existingNeed.status === "resolved") {
    return { success: false, message: "Un besoin résolu ne peut pas être modifié." };
  }

  await db
    .update(needs)
    .set({
      title: parsed.data.title,
      description: parsed.data.description,
      city: parsed.data.city,
      category: parsed.data.category,
      whatsappNumber: parsed.data.whatsappNumber,
      maxParticipants: parsed.data.maxParticipants ?? null,
    })
    .where(eq(needs.id, needId));

  return {
    success: true,
    message: "Besoin modifié avec succès.",
  };
}

export async function deleteNeed(
  needId: string
): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const [existingNeed] = await db
    .select()
    .from(needs)
    .where(
      and(
        eq(needs.id, needId),
        eq(needs.createdByUserId, session.user.id),
      ),
    );

  if (!existingNeed) {
    return {
      success: false,
      message: "Vous ne pouvez supprimer que vos propres besoins.",
    };
  }

  // Supprimer d'abord les participations associées
  await db
    .delete(participations)
    .where(eq(participations.needId, needId));

  // Puis supprimer le besoin
  await db
    .delete(needs)
    .where(eq(needs.id, needId));

  return {
    success: true,
    message: "Besoin supprimé avec succès.",
  };
}

export async function cancelParticipation(
  needId: string
): Promise<ActionResult> {
  const session = await getServerSession();

  if (!session || !session.user) {
    return { success: false, message: "Vous devez être connecté." };
  }

  const [existingNeed] = await db
    .select()
    .from(needs)
    .where(eq(needs.id, needId));

  if (!existingNeed) {
    return { success: false, message: "Ce besoin n'existe pas." };
  }

  const [existingParticipation] = await db
    .select({ id: participations.id })
    .from(participations)
    .where(
      and(
        eq(participations.needId, needId),
        eq(participations.userId, session.user.id),
      ),
    );

  if (!existingParticipation) {
    return {
      success: false,
      message: "Vous ne participez pas à ce besoin.",
    };
  }

  try {
    await db
      .delete(participations)
      .where(eq(participations.id, existingParticipation.id));

    return {
      success: true,
      message: "Votre participation a été annulée.",
    };
  } catch (error) {
    console.error("CANCEL_PARTICIPATION:", error);
    return {
      success: false,
      message: "Impossible d'annuler la participation pour le moment.",
    };
  }
}

