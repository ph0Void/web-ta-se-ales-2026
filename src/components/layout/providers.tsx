"use client";

import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

/** Proveedor de tema Claro / Oscuro (clase .dark sobre <html>). */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}
