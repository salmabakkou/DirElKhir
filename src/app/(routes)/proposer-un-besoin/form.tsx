"use client";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createNeed } from "@/app/(routes)/actions-needs";
import {
  CreateNeedInput,
  createNeedSchema,
} from "@/app/(routes)/needs-validation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const cityOptions: { value: CreateNeedInput["city"]; label: string }[] = [
  { value: "casablanca", label: "Casablanca" },
  { value: "agadir", label: "Agadir" },
  { value: "marrakech", label: "Marrakech" },
  { value: "rabat", label: "Rabat" },
  { value: "fes", label: "Fès" },
  { value: "tanger", label: "Tanger" },
  { value: "autre", label: "Autre" },
];

const categoryOptions: { value: CreateNeedInput["category"]; label: string }[] =
  [
    { value: "nettoyage", label: "Nettoyage / Propreté" },
    { value: "aide_scolaire", label: "Aide scolaire" },
    { value: "don_urgent", label: "Don urgent" },
    { value: "autre", label: "Autre" },
  ];

export default function CreateNeedForm() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const form = useForm<CreateNeedInput>({
    resolver: zodResolver(createNeedSchema),
    defaultValues: {
      title: "",
      description: "",
      city: "casablanca",
      category: "autre",
      whatsappNumber: "",
      maxParticipants: undefined,
    },
  });

  const onSubmit = (values: CreateNeedInput) => {
    startTransition(async () => {
      const result = await createNeed(values);

      if (!result.success) {
        toast.error(result.message ?? "Impossible de publier ce besoin.");
        return;
      }

      toast.success(result.message ?? "Besoin publié avec succès.");
      router.push("/");
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-5 rounded-xl border border-border bg-card/70 p-5 shadow-sm"
      >
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Titre du besoin</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex. : Soutien scolaire pour les enfants du quartier"
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description détaillée</FormLabel>
              <FormControl>
                <textarea
                  rows={4}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Expliquez le contexte, le lieu, les horaires, le type d'aide recherchée..."
                  disabled={isPending}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ville</FormLabel>
                <FormControl>
                  <select
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={isPending}
                    value={field.value}
                    onChange={field.onChange}
                  >
                    {cityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Catégorie</FormLabel>
                <FormControl>
                  <select
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={isPending}
                    value={field.value}
                    onChange={field.onChange}
                  >
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="whatsappNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Numéro WhatsApp de contact</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ex. : 0612345678 (sans espaces)"
                    disabled={isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="maxParticipants"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre maximum de participants (optionnel)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Ex. : 10 (laisser vide = illimité)"
                    disabled={isPending}
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) =>
                      field.onChange(
                        e.target.value === "" ? undefined : Number(e.target.value),
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => router.push("/")}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={isPending}>
            Publier le besoin
          </Button>
        </div>
      </form>
    </Form>
  );
}

