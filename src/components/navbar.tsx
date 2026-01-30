"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth-provider";
import SignOutButton from "@/app/(routes)/(auth)/components/button-signout";
import { User, Menu, X, Heart, Home, Users, PlusCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 border-b border-border/20 backdrop-blur-lg bg-emerald-600 text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="animate-pulse">
            <div className="h-8 w-8 rounded-full bg-white/20"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-8 w-32 rounded bg-white/20"></div>
          </div>
        </div>
      </header>
    );
  }

  const navItems = [
    { href: "/", label: "Accueil", icon: Home },
    { href: "/proposer-un-besoin", label: "Proposer", icon: PlusCircle },
    { href: "/mon-espace", label: "Mon espace", icon: Users },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/20 backdrop-blur-lg bg-emerald-600 text-white shadow-lg transition-all duration-300">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex items-center justify-between py-3">
          {/* Logo */}
          <div className="group flex items-center gap-3 transition-all duration-300 hover:scale-105">
            <div className="relative">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-lg font-black leading-none transition-all duration-300 group-hover:bg-white/20 group-hover:scale-110">
                DK
              </span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold uppercase tracking-wide transition-colors group-hover:text-yellow-300">
                Dir-Khir
              </span>
              <span className="text-xs text-emerald-100">
                L&apos;entraide de quartier
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                    isActive
                      ? "bg-emerald-600/30 border border-emerald-400/50 text-white shadow-lg shadow-emerald-500/25"
                      : "text-white/90 hover:bg-white/10 hover:text-white",
                    "hover:scale-105"
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User Actions */}
          <div className="flex items-center gap-3">
            {!user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "border-white/40 bg-transparent text-white hover:bg-white/10 hover:scale-105 transition-all duration-300",
                    pathname === "/login" && "border-emerald-400 bg-emerald-500/20 text-white",
                  )}
                >
                  Se connecter
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "default", size: "sm" }),
                    "bg-white text-emerald-800 hover:bg-emerald-50 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300",
                  )}
                >
                  Créer un compte
                </Link>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full bg-emerald-600/20 px-4 py-2 border border-emerald-400/30 backdrop-blur-sm">
                  <User className="size-4 text-emerald-200" />
                  <span className="text-sm font-medium text-white">
                    {user.name || user.username || user.email}
                  </span>
                </div>
                <SignOutButton />
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              {isMobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/20 animate-in slide-in-from-top duration-300">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300",
                      isActive
                        ? "bg-emerald-600/30 border border-emerald-400/50 text-white"
                        : "text-white/90 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Icon className="size-4" />
                    {item.label}
                  </Link>
                );
              })}
              
              {!user ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-white/20">
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "border-white/40 bg-transparent text-white hover:bg-white/10 justify-center",
                      pathname === "/login" && "border-emerald-400 bg-emerald-500/20 text-white",
                    )}
                  >
                    Se connecter
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "default", size: "sm" }),
                      "bg-white text-emerald-800 hover:bg-emerald-50 justify-center",
                    )}
                  >
                    Créer un compte
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-2 pt-2 border-t border-white/20">
                  <div className="flex items-center gap-2 rounded-full bg-emerald-600/20 px-4 py-2 border border-emerald-400/30">
                    <User className="size-4 text-emerald-200" />
                    <span className="text-sm font-medium text-white">
                      {user.name || user.username || user.email}
                    </span>
                  </div>
                  <SignOutButton />
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

