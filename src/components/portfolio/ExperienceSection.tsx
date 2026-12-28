"use client";

import React from "react";
import { motion } from "framer-motion";
import { Briefcase, Calendar, CheckCircle2, MapPin } from "lucide-react";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

export function ExperienceSection({
  experiences,
}: {
  experiences: PublicPortfolioData["experiences"];
}) {
  return (
    <section id="experience" className="relative py-20 sm:py-24 bg-[#FFFFFF] dark:bg-[#171126] transition-colors duration-200">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Experience & Leadership</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF]">
            My professional journey
          </h2>
          <p className="text-[15px] text-[#171126]/70 dark:text-[#E6D9FF]/75">
            Startup leadership, pharmacy operations entrepreneurship, machine learning pipelines, cybersecurity defense, and community IT impact.
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute left-5 sm:left-8 top-2 bottom-2 w-0.5 bg-gradient-to-b from-[#5B21B6] via-[#8B5CF6] to-[#E6D9FF] dark:to-[#24113F]"
          />

          <div className="space-y-6">
            {experiences.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="relative pl-14 sm:pl-20"
              >
                {/* Glowing timeline dot */}
                <span
                  aria-hidden="true"
                  className={`absolute left-[11px] sm:left-[23px] top-7 flex h-5 w-5 items-center justify-center rounded-full border-4 border-[#FFFFFF] dark:border-[#171126] shadow-md ${
                    exp.isCurrent ? "bg-[#5B21B6] dark:bg-[#8B5CF6] ring-4 ring-[#E6D9FF] dark:ring-[#8B5CF6]/30" : "bg-[#8B5CF6]"
                  }`}
                />

                <div className="group rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/85 dark:border-[#E6D9FF]/15 p-6 sm:p-7 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#8B5CF6] hover:soft-purple-shadow">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#E6D9FF] dark:bg-[#8B5CF6]/25 px-3 py-0.5 text-[11px] font-bold text-[#5B21B6] dark:text-[#E6D9FF]">
                          {exp.type}
                        </span>
                        {exp.isCurrent && (
                          <span className="rounded-full bg-[#24113F] dark:bg-[#8B5CF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF]">
                            Active
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#171126] dark:text-[#FFFFFF] pt-1">
                        {exp.company} —{" "}
                        <span className="text-[#5B21B6] dark:text-[#E6D9FF]">{exp.role}</span>
                      </h3>
                    </div>

                    <div className="flex flex-col sm:items-end gap-1 text-xs font-medium text-[#171126]/65 dark:text-[#E6D9FF]/70">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEFF] dark:bg-[#171126] px-3 py-1 text-[#5B21B6] dark:text-[#E6D9FF] font-semibold">
                        <Calendar className="h-3.5 w-3.5" />
                        {exp.period}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        {exp.location}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                    {exp.summary}
                  </p>

                  {exp.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 text-sm text-[#171126]/80 dark:text-[#E6D9FF]/85"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#8B5CF6] mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
