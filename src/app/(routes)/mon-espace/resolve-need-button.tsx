"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { markNeedAsResolved } from "@/app/(routes)/actions-needs";
import { toast } from "sonner";

type Props = {
  needId: string;
  initialStatus: "open" | "resolved";
};

export default function ResolveNeedButton({ needId, initialStatus }: Props) {
  const [status, setStatus] = useState<"open" | "resolved">(initialStatus);
  const [isPending, startTransition] = useTransition();

  const handleMarkResolved = () => {
    if (status === "resolved") return;

    startTransition(async () => {
      const result = await markNeedAsResolved({ needId });

      if (!result.success) {
        toast.error(result.message ?? "Impossible de mettre à jour ce besoin.");
        return;
      }

      setStatus("resolved");
      toast.success(result.message ?? "Besoin marqué comme résolu.");
    });
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={status === "resolved" ? "outline" : "default"}
      disabled={status === "resolved" || isPending}
      onClick={handleMarkResolved}
    >
      {status === "resolved" ? "Déjà résolu" : "Marquer comme résolu"}
    </Button>
  );
}

