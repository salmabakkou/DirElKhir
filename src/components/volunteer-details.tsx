"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Users, User, MapPin, Calendar, MessageCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Volunteer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  city: string;
  joinedAt: string;
  participatedIn: number;
}

interface VolunteerDetailsProps {
  needId: string;
  volunteers: Volunteer[];
  isAuthenticated?: boolean;
}

export default function VolunteerDetails({
  needId,
  volunteers,
  isAuthenticated = true,
}: VolunteerDetailsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  if (volunteers.length === 0) {
    return null;
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          if (!isAuthenticated) {
            toast.info("Connectez-vous pour voir les bénévoles.");
            router.push("/login");
            return;
          }

          setIsOpen(true);
        }}
        className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
      >
        <Users className="mr-1 size-3.5" />
        Voir les bénévoles ({volunteers.length})
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Users className="size-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Bénévoles participants
                  </h3>
                  <p className="text-sm text-gray-600">
                    {volunteers.length} bénévole{volunteers.length > 1 ? "s" : ""} engagé{volunteers.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="size-5" />
              </Button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                {volunteers.map((volunteer) => (
                  <div
                    key={volunteer.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="size-12 rounded-full bg-emerald-100 flex items-center justify-center">
                        <User className="size-6 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {volunteer.name}
                        </h4>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <MapPin className="size-3" />
                            <span>{volunteer.city}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="size-3" />
                            <span>Rejoint le {new Date(volunteer.joinedAt).toLocaleDateString('fr-FR')}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="size-3" />
                            <span>{volunteer.participatedIn} participation{volunteer.participatedIn > 1 ? "s" : ""}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {volunteer.phone && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        >
                          <a
                            href={`https://wa.me/${volunteer.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <MessageCircle className="mr-1 size-3.5" />
                            WhatsApp
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
