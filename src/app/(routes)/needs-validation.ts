import { z } from "zod";

export const cityValues = [
  "casablanca",
  "agadir",
  "marrakech",
  "rabat",
  "fes",
  "tanger",
  "autre",
] as const;

export type CityValue = (typeof cityValues)[number];

export const categoryValues = [
  "nettoyage",
  "aide_scolaire",
  "don_urgent",
  "autre",
] as const;

export type CategoryValue = (typeof categoryValues)[number];

export const createNeedSchema = z.object({
  title: z
    .string()
    .min(5, "Le titre doit contenir au moins 5 caractères")
    .max(120, "Le titre est trop long"),
  description: z
    .string()
    .min(20, "Merci de décrire le besoin plus en détail"),
  city: z.enum(cityValues, {
    errorMap: () => ({ message: "Ville invalide" }),
  }),
  category: z.enum(categoryValues, {
    errorMap: () => ({ message: "Catégorie invalide" }),
  }),
  whatsappNumber: z
    .string()
    .min(8, "Numéro WhatsApp invalide")
    .max(20, "Numéro WhatsApp invalide"),
  maxParticipants: z
    .number()
    .int("Le nombre de participants doit être un entier")
    .min(1, "Le nombre minimum de participants est 1")
    .max(1000, "Le nombre maximum de participants est 1000")
    .optional(),
});

export type CreateNeedInput = z.infer<typeof createNeedSchema>;

export const participateSchema = z.object({
  needId: z.string().uuid("Identifiant de besoin invalide"),
});

export type ParticipateInput = z.infer<typeof participateSchema>;

export const markResolvedSchema = z.object({
  needId: z.string().uuid("Identifiant de besoin invalide"),
});

export type MarkResolvedInput = z.infer<typeof markResolvedSchema>;

