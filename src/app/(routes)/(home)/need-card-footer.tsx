"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import VolunteerDetails from "@/components/volunteer-details";
import NeedActions from "@/components/need-actions";
import NeedCardActions from "./need-card-actions";
import { Button } from "@/components/ui/button";
import { cancelParticipation } from "@/app/(routes)/actions-needs";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Volunteer = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  city: string;
  joinedAt: string;
  participatedIn: number;
};

type Props = {
  needId: string;
  whatsappNumber: string;
  initialVolunteers: number;
  maxParticipants: number | null;
  isAuthenticated: boolean;
  disabled?: boolean;
  hasParticipatedInitially: boolean;
  isCreator: boolean;
  isResolved: boolean;
  volunteers: Volunteer[];
};

export default function NeedCardFooter({
  needId,
  whatsappNumber,
  initialVolunteers,
  maxParticipants,
  isAuthenticated,
  disabled,
  hasParticipatedInitially,
  isCreator,
  isResolved,
  volunteers,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const [volunteersCount, setVolunteersCount] = useState(initialVolunteers);
  const [hasParticipated, setHasParticipated] = useState(hasParticipatedInitially);

  const volunteersLabel =
    volunteersCount === 0
      ? "Soyez le premier à aider"
      : `${volunteersCount} citoyen${volunteersCount > 1 ? "s" : ""} aident déjà`;

  const handleCancel = () => {
    startTransition(async () => {
      const result = await cancelParticipation(needId);

      if (!result.success) {
        toast.error(result.message ?? "Impossible d'annuler la participation.");
        return;
      }

      toast.success(result.message ?? "Participation annulée.");
      setHasParticipated(false);
      setVolunteersCount((prev) => Math.max(prev - 1, 0));
    });
  };

  return (
    <div className="mt-5 flex items-end justify-between gap-3">
      <div className="flex flex-col">
        <div className="text-sm font-semibold text-gray-900">
          {maxParticipants !== null ? `${volunteersCount}/${maxParticipants}` : volunteersLabel}
        </div>
        {maxParticipants && (
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div
              className="bg-red-500 h-2 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min((volunteersCount / maxParticipants) * 100, 100)}%`,
              }}
            ></div>
          </div>
        )}
      </div>

      <div className="flex flex-col items-end gap-2">
        <div className="flex min-h-9 items-center gap-2">
          <Link
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => {
              if (!isAuthenticated) {
                event.preventDefault();
                toast.info("Connectez-vous pour contacter via WhatsApp.");
                router.push("/login");
              }
            }}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:scale-105 transition-all duration-300",
            )}
          >
            <MessageCircle className="mr-1 size-3.5" />
            WhatsApp
          </Link>

          <NeedCardActions
            needId={needId}
            initialVolunteers={initialVolunteers}
            maxParticipants={maxParticipants}
            isAuthenticated={isAuthenticated}
            disabled={disabled}
            hasParticipatedInitially={hasParticipatedInitially}
            volunteers={volunteersCount}
            setVolunteers={setVolunteersCount}
            hasParticipated={hasParticipated}
            setHasParticipated={setHasParticipated}
          />

          <NeedActions
            needId={needId}
            isCreator={isCreator}
            hasParticipated={hasParticipated}
            isResolved={isResolved}
            showEdit={false}
            iconOnlyDelete
          />
        </div>

        <div className="flex min-h-9 items-center gap-2">
          <VolunteerDetails
            needId={needId}
            volunteers={volunteers}
            isAuthenticated={isAuthenticated}
          />

          {hasParticipated && !isCreator && !isResolved && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={isPending}
              className="border-orange-200 text-orange-700 hover:bg-orange-50"
            >
              <X className="mr-1 size-3.5" />
              {isPending ? "Annulation..." : "Annuler ma participation"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
