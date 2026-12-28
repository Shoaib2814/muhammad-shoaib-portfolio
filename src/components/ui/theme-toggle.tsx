"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme-provider";

export function ThemeToggle({
  variant = "nav",
  showLabel = false,
}: {
  variant?: "nav" | "surface";
  showLabel?: boolean;
}) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  const baseClass =
    variant === "nav"
      ? "border-[#E6D9FF]/28 bg-[#FFFFFF]/10 text-[#FFFFFF] hover:bg-[#8B5CF6] hover:border-[#8B5CF6]"
      : "border-[#E6D9FF] bg-[#FFFFFF] text-[#5B21B6] hover:bg-[#F3EEFF] dark:border-[#8B5CF6]/35 dark:bg-[#24113F] dark:text-[#E6D9FF] dark:hover:bg-[#5B21B6]/40";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`inline-flex items-center justify-center gap-2 rounded-full border transition duration-200 cursor-pointer shrink-0 ${
        showLabel ? "px-3.5 py-2 text-xs font-semibold" : "h-9 w-9"
      } ${baseClass}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16 }}
            className="inline-flex"
          >
            <Sun className="h-4 w-4 text-[#E6D9FF]" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.16 }}
            className="inline-flex"
          >
            <Moon className="h-4 w-4" />
          </motion.span>
        )}
      </AnimatePresence>
      {showLabel && (
        <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
      )}
    </button>
  );
}
