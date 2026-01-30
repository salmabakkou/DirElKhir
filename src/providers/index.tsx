import { Toaster } from "@/components/ui/sonner";
import NextTopLoader from "nextjs-toploader";
import { AuthProvider } from "@/components/auth-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <NextTopLoader easing="ease" showSpinner={false} color="var(--primary)" />
      {children}
      <Toaster position="top-center" />
    </AuthProvider>
  );
}
