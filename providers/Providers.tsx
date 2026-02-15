"use client";

import { ThemeProvider } from "next-themes";
import { createContext, useContext, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";

const AuthContext = createContext<ReturnType<typeof useAuth> | null>(null);

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within Providers");
  return ctx;
}

export function Providers({ children }: { children: ReactNode }) {
  const auth = useAuth();
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
    >
      <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
    </ThemeProvider>
  );
}
