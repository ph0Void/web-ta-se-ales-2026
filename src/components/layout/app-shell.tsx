"use client";

import { useEffect, type ReactNode } from "react";
import { ChatPanel } from "@/components/ai/chat-panel";
import { useConfigStore } from "@/lib/store/config-store";
import { useUiStore } from "@/lib/store/ui-store";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/** Marco principal adaptable (celular, tablet y escritorio) con panel IA empujable a la derecha. */
export function AppShell({ children }: { children: ReactNode }) {
  const proyector = useUiStore((s) => s.proyector);
  const cargarConfig = useConfigStore((s) => s.cargar);

  useEffect(() => {
    document.documentElement.classList.toggle("proyector", proyector);
  }, [proyector]);

  useEffect(() => {
    void cargarConfig();
  }, [cargarConfig]);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col transition-all duration-200">
        <Topbar />
        <main className="min-w-0 flex-1 px-3 pb-20 pt-3 sm:px-5 md:p-6">{children}</main>
      </div>
      <ChatPanel />
    </div>
  );
}
