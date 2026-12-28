"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { isSafeHref } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

export function EducationCertsSection({
  educations,
  certifications,
}: {
  educations: PublicPortfolioData["educations"];
  certifications: PublicPortfolioData["certifications"];
}) {
  const [expandedCertId, setExpandedCertId] = useState<string | null>(
    certifications[0]?.id ?? null
  );

  return (
    <section id="education" className="relative py-20 sm:py-24 bg-[#FFFFFF] dark:bg-[#171126] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Education & Certifications</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF]">
            Academic background & credentials
          </h2>
          <p className="text-[15px] text-[#171126]/70 dark:text-[#E6D9FF]/75">
            Formal software engineering education backed by industry-recognized Google Cybersecurity, PITP MUET, and specialized security training programs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Education Column */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF] flex items-center gap-2 mb-2">
              <GraduationCap className="h-4 w-4" />
              Education
            </h3>
            {educations.map((edu, idx) => (
              <motion.div
                key={edu.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/85 dark:border-[#E6D9FF]/15 p-5 shadow-sm transition hover:border-[#8B5CF6] hover:soft-purple-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F3EEFF] dark:bg-[#8B5CF6]/20 text-[#5B21B6] dark:text-[#E6D9FF]">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#171126] dark:border-[#8B5CF6]/30 px-3 py-1 text-[11px] font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
                    {edu.period}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-base font-bold text-[#171126] dark:text-[#FFFFFF]">
                  {edu.degree}
                </h4>
                <p className="mt-0.5 text-sm font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
                  {edu.institution}
                </p>
                {edu.grade && (
                  <p className="mt-1 inline-flex rounded-full bg-[#E6D9FF]/60 dark:bg-[#8B5CF6]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#24113F] dark:text-[#FFFFFF]">
                    {edu.grade}
                  </p>
                )}
                {edu.description && (
                  <p className="mt-2.5 text-xs text-[#171126]/70 dark:text-[#E6D9FF]/75 leading-relaxed">
                    {edu.description}
                  </p>
                )}
              </motion.div>
            ))}
          </div>

          {/* Certifications Column */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF] flex items-center gap-2 mb-2">
              <Award className="h-4 w-4" />
              Certifications & Specialized Training
            </h3>
            {certifications.map((cert, idx) => {
              const isOpen = expandedCertId === cert.id;
              const isFlagship = idx === 0 || cert.modules.length >= 5;
              return (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={`rounded-3xl border transition overflow-hidden ${
                    isFlagship
                      ? "border-[#8B5CF6]/45 bg-gradient-to-br from-[#F3EEFF]/80 via-[#FFFFFF] to-[#F3EEFF]/45 dark:from-[#5B21B6]/30 dark:via-[#24113F] dark:to-[#171126] soft-purple-shadow"
                      : "border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/85 dark:border-[#E6D9FF]/15 hover:border-[#8B5CF6]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedCertId(isOpen ? null : cert.id)}
                    className="w-full p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          isFlagship
                            ? "bg-[#24113F] dark:bg-[#8B5CF6] text-[#E6D9FF] dark:text-[#FFFFFF]"
                            : "bg-[#F3EEFF] dark:bg-[#8B5CF6]/20 text-[#5B21B6] dark:text-[#E6D9FF]"
                        }`}
                      >
                        <ShieldCheck className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {cert.badgeLabel && (
                            <span className="rounded-full bg-[#E6D9FF] dark:bg-[#8B5CF6]/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF]">
                              {cert.badgeLabel}
                            </span>
                          )}
                          <span className="text-xs font-semibold text-[#8B5CF6]">
                            {cert.year}
                          </span>
                        </div>
                        <h4 className="font-display text-base sm:text-lg font-bold text-[#171126] dark:text-[#FFFFFF]">
                          {cert.title}
                        </h4>
                        <p className="text-sm font-medium text-[#171126]/70 dark:text-[#E6D9FF]/75">
                          {cert.issuer}
                        </p>
                      </div>
                    </div>

                    {cert.modules.length > 0 && (
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#5B21B6] dark:text-[#E6D9FF] mt-1 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    )}
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 space-y-4 border-t border-[#E6D9FF]/80 dark:border-[#E6D9FF]/15 pt-4">
                          {cert.description && (
                            <p className="text-sm text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                              {cert.description}
                            </p>
                          )}
                          {cert.modules.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {cert.modules.map((mod, mIdx) => (
                                <div
                                  key={mIdx}
                                  className="flex items-start gap-2 rounded-2xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126]/85 dark:border-[#E6D9FF]/15 p-3 text-xs font-medium text-[#171126] dark:text-[#E6D9FF]"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#8B5CF6] mt-0.5" />
                                  <span className="leading-snug">{mod}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {isSafeHref(cert.credentialUrl) && (
                            <a
                              href={cert.credentialUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] dark:bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#24113F] transition"
                            >
                              <span>Verify Credential</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
