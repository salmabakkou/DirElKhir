"use client";

import { useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { participateInNeed } from "@/app/(routes)/actions-needs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

type Props = {
  needId: string;
  initialVolunteers: number;
  maxParticipants: number | null;
  isAuthenticated: boolean;
  disabled?: boolean;
  hasParticipatedInitially: boolean;
  volunteers?: number;
  setVolunteers?: Dispatch<SetStateAction<number>>;
  hasParticipated?: boolean;
  setHasParticipated?: Dispatch<SetStateAction<boolean>>;
};

export default function NeedCardActions({
  needId,
  initialVolunteers,
  maxParticipants,
  isAuthenticated,
  disabled,
  hasParticipatedInitially,
  volunteers: controlledVolunteers,
  setVolunteers: setControlledVolunteers,
  hasParticipated: controlledHasParticipated,
  setHasParticipated: setControlledHasParticipated,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [internalVolunteers, setInternalVolunteers] = useState(initialVolunteers);
  const [internalHasParticipated, setInternalHasParticipated] = useState(
    hasParticipatedInitially,
  );

  const volunteers = controlledVolunteers ?? internalVolunteers;
  const setVolunteers = setControlledVolunteers ?? setInternalVolunteers;
  const hasParticipated = controlledHasParticipated ?? internalHasParticipated;
  const setHasParticipated =
    setControlledHasParticipated ?? setInternalHasParticipated;

  const isMaxReached =
    maxParticipants !== null && volunteers >= maxParticipants;
  const isDisabled =
    disabled || isPending || hasParticipated || isMaxReached;

  const handleParticipate = () => {
    if (!isAuthenticated) {
      toast.info("Connectez-vous pour participer à ce besoin.");
      router.push("/login");
      return;
    }

    startTransition(async () => {
      const result = await participateInNeed({ needId });

      if (!result.success) {
        toast.error(result.message ?? "Impossible de participer pour le moment.");
        return;
      }

      setHasParticipated(true);
      setVolunteers((prev) => prev + 1);
      toast.success(result.message ?? "Merci pour votre participation !");
    });
  };

  return (
    <Button
      type="button"
      size="sm"
      disabled={isDisabled}
      onClick={handleParticipate}
      title={
        !isAuthenticated
          ? "Connectez-vous pour participer"
          : hasParticipated
            ? "Vous participez déjà"
            : isMaxReached
              ? "Le nombre maximum de participants est atteint"
              : undefined
      }
      variant={isMaxReached ? "outline" : "default"}
      className={cn(
        "transition-all duration-300 hover:scale-105 font-medium",
        hasParticipated 
          ? "bg-green-600 text-white border-0" 
          : isMaxReached 
            ? "border-gray-300 text-gray-600 bg-gray-50" 
            : "bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl"
      )}
    >
      {hasParticipated
        ? "Participé"
        : isMaxReached
          ? "Complet"
          : "Je participe"}
    </Button>
  );
}

