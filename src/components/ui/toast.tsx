"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  kind: ToastKind;
}

interface ToastContextValue {
  notify: (opts: { title: string; description?: string; kind?: ToastKind }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({
      title,
      description,
      kind = "success",
    }: {
      title: string;
      description?: string;
      kind?: ToastKind;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, kind }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 w-[min(92vw,360px)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur-md ${
                toast.kind === "error"
                  ? "bg-[#24113F] text-[#FFFFFF] border-[#8B5CF6]"
                  : toast.kind === "info"
                  ? "bg-[#F3EEFF] text-[#171126] border-[#8B5CF6]/40 dark:bg-[#24113F] dark:text-[#FFFFFF] dark:border-[#8B5CF6]/45"
                  : "bg-[#FFFFFF] text-[#171126] border-[#E6D9FF] dark:bg-[#24113F] dark:text-[#FFFFFF] dark:border-[#8B5CF6]/40"
              }`}
              style={{
                boxShadow: "0 18px 40px -14px rgba(36, 17, 63, 0.28)",
              }}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${
                  toast.kind === "error"
                    ? "bg-[#8B5CF6] text-[#FFFFFF]"
                    : toast.kind === "info"
                    ? "bg-[#E6D9FF] text-[#5B21B6]"
                    : "bg-[#5B21B6] text-[#FFFFFF]"
                }`}
              >
                {toast.kind === "error" ? (
                  <AlertCircle className="h-4 w-4" />
                ) : toast.kind === "info" ? (
                  <Info className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-snug">{toast.title}</p>
                {toast.description && (
                  <p
                    className={`mt-0.5 text-xs leading-relaxed ${
                      toast.kind === "error"
                        ? "text-[#E6D9FF]"
                        : "text-[#171126]/70 dark:text-[#E6D9FF]/80"
                    }`}
                  >
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className={`rounded-lg p-1 transition ${
                  toast.kind === "error"
                    ? "text-[#E6D9FF] hover:bg-[#FFFFFF]/10"
                    : "text-[#171126]/50 hover:bg-[#F3EEFF] hover:text-[#5B21B6] dark:text-[#E6D9FF]/80 dark:hover:bg-[#FFFFFF]/10 dark:hover:text-[#FFFFFF]"
                }`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
