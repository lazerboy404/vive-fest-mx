import type { Metadata } from "next";

import { AuthGate } from "@/components/admin/auth-gate";
import { AuthProvider } from "@/components/admin/auth-provider";

export const metadata: Metadata = {
  title: "Panel editorial",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <AuthGate>{children}</AuthGate>
    </AuthProvider>
  );
}
