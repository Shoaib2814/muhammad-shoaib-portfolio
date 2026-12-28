"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Cpu,
  MonitorSmartphone,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { SKILL_CATEGORY_LABELS } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

const CATEGORY_ORDER = [
  "LANGUAGES_BACKEND",
  "FRONTEND_MOBILE",
  "AI_ML_CV",
  "CYBERSECURITY",
  "HARDWARE_IOT_TOOLS",
] as const;

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LANGUAGES_BACKEND: Code2,
  FRONTEND_MOBILE: MonitorSmartphone,
  AI_ML_CV: BrainCircuit,
  CYBERSECURITY: ShieldAlert,
  HARDWARE_IOT_TOOLS: Cpu,
};

export function SkillsSection({ skills }: { skills: PublicPortfolioData["skills"] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skills.filter((s) => {
      const catOk = selectedCategory === "ALL" || s.category === selectedCategory;
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (SKILL_CATEGORY_LABELS[s.category] || "").toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [skills, selectedCategory, query]);

  const grouped = useMemo(() => {
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      label: SKILL_CATEGORY_LABELS[cat],
      items: filtered.filter((s) => s.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <section
      id="skills"
      className="relative py-20 sm:py-24 bg-[#F3EEFF]/55 border-y border-[#E6D9FF] dark:bg-[#24113F]/55 dark:border-[#E6D9FF]/12 transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row with Subtle 3D Laptop Visual */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Technical Skills Matrix</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF]">
              Technologies I work with
            </h2>
            <p className="max-w-2xl text-[15px] text-[#171126]/70 dark:text-[#E6D9FF]/75">
              Full-stack backend engineering, modern interfaces, production computer vision pipelines, cybersecurity operations, and edge hardware tooling.
            </p>
          </div>
          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <div className="w-48 h-36 rounded-3xl overflow-hidden border border-[#E6D9FF] dark:border-[#8B5CF6]/40 bg-[#F3EEFF] dark:bg-[#24113F] soft-purple-shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gallery/skills-laptop.jpg"
                alt="3D purple coding laptop accent"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-[#5B21B6] text-[#FFFFFF] btn-purple-shadow dark:bg-[#8B5CF6]"
                  : "bg-[#FFFFFF] text-[#171126]/80 border border-[#E6D9FF] hover:border-[#8B5CF6] hover:text-[#5B21B6] dark:bg-[#171126] dark:text-[#E6D9FF] dark:border-[#E6D9FF]/18 dark:hover:border-[#8B5CF6]"
              }`}
            >
              All ({skills.length})
            </button>
            {CATEGORY_ORDER.map((cat) => {
              const count = skills.filter((s) => s.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#5B21B6] text-[#FFFFFF] btn-purple-shadow dark:bg-[#8B5CF6]"
                      : "bg-[#FFFFFF] text-[#171126]/80 border border-[#E6D9FF] hover:border-[#8B5CF6] hover:text-[#5B21B6] dark:bg-[#171126] dark:text-[#E6D9FF] dark:border-[#E6D9FF]/18 dark:hover:border-[#8B5CF6]"
                  }`}
                >
                  {SKILL_CATEGORY_LABELS[cat]}{" "}
                  <span className={active ? "text-[#E6D9FF]" : "text-[#8B5CF6]"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills or tools..."
              aria-label="Search skills"
              className="w-full rounded-full border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 py-2.5 pl-10 pr-4 text-sm text-[#171126] placeholder:text-[#171126]/45 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        {/* Category Cards Grid */}
        {grouped.length === 0 ? (
          <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/18 p-12 text-center">
            <p className="font-display text-lg font-bold text-[#24113F] dark:text-[#FFFFFF]">
              No skills match &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("ALL");
              }}
              className="mt-4 rounded-full bg-[#F3EEFF] dark:bg-[#5B21B6] px-5 py-2 text-xs font-semibold text-[#5B21B6] dark:text-[#FFFFFF] hover:bg-[#E6D9FF]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {grouped.map((group) => {
                const Icon = CATEGORY_ICONS[group.category] || Code2;
                const isWide = selectedCategory !== "ALL" || group.category === "LANGUAGES_BACKEND";
                return (
                  <motion.div
                    layout
                    key={group.category}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28 }}
                    className={`rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126]/90 dark:border-[#E6D9FF]/15 p-6 shadow-sm hover:border-[#8B5CF6]/70 hover:soft-purple-shadow transition ${
                      isWide && selectedCategory === "ALL" ? "md:col-span-2 lg:col-span-2" : selectedCategory !== "ALL" ? "md:col-span-2 lg:col-span-3" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3EEFF] to-[#E6D9FF] dark:from-[#5B21B6]/45 dark:to-[#24113F] text-[#5B21B6] dark:text-[#E6D9FF]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <h3 className="font-display text-base font-bold text-[#171126] dark:text-[#FFFFFF]">
                            {group.label}
                          </h3>
                          <p className="text-xs text-[#171126]/55 dark:text-[#E6D9FF]/60">
                            {group.items.length} technologies
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {group.items.map((skill) => (
                        <div
                          key={skill.id}
                          title={skill.description || `${skill.name} • ${skill.level}`}
                          className={`group/pill inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                            skill.isFeatured
                              ? "border-[#8B5CF6]/40 bg-[#F3EEFF] text-[#24113F] hover:bg-[#5B21B6] hover:text-[#FFFFFF] hover:border-[#5B21B6] dark:bg-[#24113F] dark:text-[#FFFFFF] dark:border-[#8B5CF6]/45 dark:hover:bg-[#8B5CF6]"
                              : "border-[#E6D9FF] bg-[#FFFFFF] text-[#171126]/85 hover:bg-[#F3EEFF] hover:border-[#8B5CF6] dark:bg-[#24113F]/55 dark:text-[#E6D9FF] dark:border-[#E6D9FF]/15 dark:hover:bg-[#5B21B6]/40"
                          }`}
                        >
                          <span>{skill.name}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold transition ${
                              skill.isFeatured
                                ? "bg-[#FFFFFF] text-[#5B21B6] group-hover/pill:bg-[#8B5CF6] group-hover/pill:text-[#FFFFFF] dark:bg-[#8B5CF6]/30 dark:text-[#E6D9FF]"
                                : "bg-[#F3EEFF] text-[#8B5CF6] dark:bg-[#171126] dark:text-[#E6D9FF]/75"
                            }`}
                          >
                            {skill.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
