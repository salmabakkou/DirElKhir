"use client";

import { useState } from "react";
import { signOut } from "@/lib/auth/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export default function SignOutButton() {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();
  const { refreshAuth } = useAuth();

  const onSignOut = async () => {
    setIsPending(true);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          setIsPending(false);
          refreshAuth();
          router.push("/");
        },
      },
    });
  };

  return (
    <Button
      disabled={isPending}
      onClick={onSignOut}
      variant="outline"
      size="sm"
      className="border-red-400/40 bg-red-600/20 text-red-100 hover:bg-red-600/30"
    >
      {isPending ? "Déconnexion..." : "Déconnexion"}
    </Button>
  );
}
