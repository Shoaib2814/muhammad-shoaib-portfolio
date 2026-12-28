"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Building2,
  Compass,
  MapPin,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

const SECTOR_ICONS = [Zap, Shield, Compass, Building2];

export function AboutSection({ data }: { data: PublicPortfolioData }) {
  const profile = data.profile;
  if (!profile) return null;

  return (
    <section id="about" className="relative py-20 sm:py-24 bg-[#FFFFFF] dark:bg-[#171126] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>About Me</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF] leading-tight">
              Engineering resilient systems from{" "}
              <span className="text-gradient-purple">Edge AI to Enterprise</span>.
            </h2>

            <p className="text-[15px] leading-relaxed text-[#171126]/80 dark:text-[#E6D9FF]/85">
              {profile.bio}
            </p>

            <p className="text-[15px] leading-relaxed text-[#171126]/75 dark:text-[#E6D9FF]/75">
              {profile.careerObjective}
            </p>

            {/* Quick Facts Card */}
            <div className="rounded-2xl border border-[#E6D9FF] bg-[#F3EEFF]/65 dark:bg-[#24113F] dark:border-[#E6D9FF]/15 p-5 space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#5B21B6] dark:text-[#8B5CF6] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF] uppercase tracking-wider">
                    Location
                  </p>
                  <p className="text-sm font-medium text-[#171126] dark:text-[#FFFFFF]">
                    {profile.location}
                  </p>
                </div>
              </div>
              <div className="h-px bg-[#E6D9FF] dark:bg-[#E6D9FF]/15" />
              <div className="flex items-start gap-3">
                <Briefcase className="h-4 w-4 text-[#5B21B6] dark:text-[#8B5CF6] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF] uppercase tracking-wider">
                    Target Roles
                  </p>
                  <p className="text-sm font-medium text-[#171126] dark:text-[#FFFFFF]">
                    {profile.targetRoles}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#24113F] dark:border dark:border-[#8B5CF6]/35 p-4 text-[#FFFFFF] flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#8B5CF6] animate-pulse" />
              <p className="text-xs sm:text-sm font-medium text-[#E6D9FF] leading-snug">
                {profile.availability}
              </p>
            </div>
          </motion.div>

          {/* Right: 4 Sector Alignment Cards + 3 Engineering Strengths */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.sectorCards.map((card, idx) => {
                const Icon = SECTOR_ICONS[idx % SECTOR_ICONS.length];
                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    className="group rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/85 dark:border-[#E6D9FF]/15 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6] hover:soft-purple-shadow"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3EEFF] text-[#5B21B6] dark:bg-[#8B5CF6]/20 dark:text-[#E6D9FF] transition group-hover:bg-[#5B21B6] group-hover:text-[#FFFFFF]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-display text-xs font-bold text-[#8B5CF6]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#171126] dark:text-[#FFFFFF] leading-snug">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#171126]/70 dark:text-[#E6D9FF]/75 leading-relaxed">
                      {card.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Strengths Strip */}
            {profile.strengths.length > 0 && (
              <div className="rounded-3xl border border-[#E6D9FF] bg-gradient-to-br from-[#F3EEFF] via-[#FFFFFF] to-[#F3EEFF] dark:from-[#24113F] dark:via-[#171126] dark:to-[#24113F] dark:border-[#8B5CF6]/30 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF] mb-4">
                  Core Engineering Strengths
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {profile.strengths.map((s) => (
                    <div key={s.title} className="space-y-1.5">
                      <h4 className="font-display text-sm font-bold text-[#24113F] dark:text-[#FFFFFF]">
                        {s.title}
                      </h4>
                      <p className="text-xs text-[#171126]/70 dark:text-[#E6D9FF]/75 leading-relaxed">
                        {s.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
