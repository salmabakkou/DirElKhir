"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Users, User, MapPin, Calendar, MessageCircle, X, Mail, Phone } from "lucide-react";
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

      {isOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden border border-gray-100">
              <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-gray-100 bg-white/95 backdrop-blur">
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center shadow-sm">
                    <Users className="size-6 text-emerald-700" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Bénévoles participants
                    </h3>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {volunteers.length} bénévole{volunteers.length > 1 ? "s" : ""} engagé{volunteers.length > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <X className="size-5" />
                </Button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="grid gap-4">
                  {volunteers.map((volunteer) => (
                    <div
                      key={volunteer.id}
                      className="group relative rounded-xl border border-gray-200 bg-gradient-to-br from-white to-gray-50/50 p-5 hover:shadow-md hover:border-emerald-200 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between gap-5">
                        <div className="flex items-start gap-4">
                          <div className="size-14 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center shadow-sm flex-shrink-0">
                            <User className="size-7 text-emerald-700" />
                          </div>
                          <div className="space-y-2">
                            <h4 className="font-bold text-gray-900 text-lg">
                              {volunteer.name}
                            </h4>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                                <MapPin className="size-3.5 text-red-500" />
                                <span className="font-medium">{volunteer.city}</span>
                              </div>
                              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                                <Calendar className="size-3.5 text-blue-500" />
                                <span className="font-medium">Rejoint le {new Date(volunteer.joinedAt).toLocaleDateString('fr-FR')}</span>
                              </div>
                              <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                                <Users className="size-3.5 text-emerald-500" />
                                <span className="font-medium">{volunteer.participatedIn} participation{volunteer.participatedIn > 1 ? "s" : ""}</span>
                              </div>
                            </div>
                            {(volunteer.email || volunteer.phone) && (
                              <div className="flex items-center gap-2 pt-1">
                                {volunteer.email && (
                                  <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    <Mail className="size-3" />
                                    {volunteer.email}
                                  </div>
                                )}
                                {volunteer.phone && (
                                  <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    <Phone className="size-3" />
                                    {volunteer.phone}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex-shrink-0">
                          {volunteer.phone && (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-200"
                            >
                              <a
                                href={`https://wa.me/${volunteer.phone.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MessageCircle className="mr-1.5 size-4" />
                                WhatsApp
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
