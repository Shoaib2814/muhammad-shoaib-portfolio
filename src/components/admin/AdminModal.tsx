"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = "max-w-2xl",
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24113F]/70 backdrop-blur-sm p-3 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidth} flex flex-col max-h-[90vh] overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#171126] border border-[#E6D9FF] dark:border-[#8B5CF6]/35 shadow-2xl`}
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#FFFFFF]/95 dark:bg-[#24113F]/95 px-6 py-4 backdrop-blur-md">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#171126] dark:text-[#FFFFFF]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[#171126]/60 dark:text-[#E6D9FF]/70 mt-0.5">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EEFF] dark:bg-[#8B5CF6]/25 text-[#24113F] dark:text-[#FFFFFF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
