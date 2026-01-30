"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteNeed } from "@/app/(routes)/actions-needs";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface NeedActionsProps {
  needId: string;
  isCreator: boolean;
  hasParticipated: boolean;
  isResolved: boolean;
  showEdit?: boolean;
  iconOnlyDelete?: boolean;
}

export default function NeedActions({
  needId,
  isCreator,
  hasParticipated: _hasParticipated,
  isResolved: _isResolved,
  showEdit = true,
  iconOnlyDelete = false,
}: NeedActionsProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleEdit = () => {
    router.push(`/besoin/${needId}/modifier`);
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteNeed(needId);

      if (!result.success) {
        toast.error(result.message ?? "Impossible de supprimer le besoin.");
        return;
      }

      toast.success(result.message ?? "Besoin supprimé avec succès !");
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      {/* Actions du créateur */}
      {isCreator && (
        <>
          {showEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              disabled={isPending}
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <Pencil className="mr-1 size-3.5" />
              Modifier
            </Button>
          )}
          {iconOnlyDelete ? (
            <Button
              variant="outline"
              size="icon"
              onClick={handleDelete}
              disabled={isPending}
              className="border-red-200 text-red-700 hover:bg-red-50"
              title={isPending ? "Suppression..." : "Supprimer"}
            >
              <Trash2 className="size-4" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              disabled={isPending}
              className="border-red-200 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="mr-1 size-3.5" />
              {isPending ? "Suppression..." : "Supprimer"}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
