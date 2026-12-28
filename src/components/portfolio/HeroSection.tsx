"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Code2,
  Download,
  FolderGit2,
  GraduationCap,
  Layers,
  Play,
  Quote,
} from "lucide-react";
import { SocialIcon } from "@/components/ui/social-icon";
import { isSafeHref } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

export function HeroSection({ data }: { data: PublicPortfolioData }) {
  const profile = data.profile;
  if (!profile) return null;

  const statsItems = [
    {
      icon: FolderGit2,
      value: `${String(data.stats.featuredProjects).padStart(2, "0")}+`,
      label: "Featured Projects",
    },
    {
      icon: GraduationCap,
      value: profile.graduationYear,
      label: "BS SWE Graduation",
    },
    {
      icon: Layers,
      value: "05",
      label: "Core Domains",
    },
    {
      icon: Award,
      value: `${data.stats.totalSkills}+`,
      label: "Technical Skills",
    },
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden hero-surface pt-8 pb-16 sm:pt-12 sm:pb-20 -mt-20 pt-28 sm:pt-32"
    >
      {/* Subtle geometric background grid & soft orbs */}
      <div className="pointer-events-none absolute inset-0 subtle-grid opacity-55" />
      <div className="pointer-events-none absolute -top-24 right-[-6rem] h-[420px] w-[420px] rounded-full bg-[#E6D9FF]/55 dark:bg-[#8B5CF6]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-[-6rem] h-[300px] w-[300px] rounded-full bg-[#F3EEFF] dark:bg-[#5B21B6]/25 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT: Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E6D9FF]/80 border border-[#8B5CF6]/25 dark:bg-[#24113F] dark:border-[#8B5CF6]/40 px-4 py-1.5 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF] shadow-sm">
              <Code2 className="h-3.5 w-3.5" />
              <span>{profile.eyebrow}</span>
              <span className="h-1 w-1 rounded-full bg-[#8B5CF6]" />
              <span className="text-[#24113F] dark:text-[#FFFFFF]">BS SWE {profile.graduationYear}</span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-6xl xl:text-[64px] font-extrabold tracking-[-0.03em] leading-[1.03] text-[#171126] dark:text-[#FFFFFF]">
                {profile.displayFirst}{" "}
                <span className="text-gradient-purple">{profile.displayMiddle}</span>{" "}
                {profile.displayLast}
              </h1>

              <p className="text-base sm:text-lg font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
                {profile.roleLine}
              </p>

              <p className="max-w-2xl text-base sm:text-lg text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                &ldquo;{profile.tagline.replace(/^"|"$/g, "")}&rdquo;
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-6 py-3.5 text-sm font-semibold text-[#FFFFFF] btn-purple-shadow transition duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <span>Explore My Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>

              {data.hasActiveResume && (
                <a
                  href="/api/resume/download"
                  className="inline-flex items-center gap-2 rounded-full border border-[#E6D9FF] bg-[#FFFFFF]/90 px-5 py-3.5 text-sm font-semibold text-[#24113F] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#8B5CF6] hover:bg-[#F3EEFF] dark:bg-[#24113F] dark:text-[#FFFFFF] dark:border-[#8B5CF6]/40 dark:hover:bg-[#5B21B6]/50"
                >
                  <Download className="h-4 w-4 text-[#5B21B6] dark:text-[#E6D9FF]" />
                  <span>Download CV</span>
                </a>
              )}

              <a
                href="#journey"
                className="inline-flex items-center gap-2 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] px-5 py-3.5 text-sm font-semibold text-[#5B21B6] transition duration-200 hover:-translate-y-0.5 hover:bg-[#E6D9FF] dark:bg-[#24113F]/80 dark:border-[#E6D9FF]/20 dark:text-[#E6D9FF] dark:hover:bg-[#5B21B6]/40"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#8B5CF6] text-[#FFFFFF]">
                  <Play className="h-2.5 w-2.5 fill-current ml-0.5" />
                </span>
                <span>View My Journey</span>
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="text-xs font-medium text-[#171126]/55 dark:text-[#E6D9FF]/65 mr-1">
                Connect:
              </span>
              {data.socialLinks.map((link) => {
                if (!isSafeHref(link.url)) return null;
                const external = link.url.startsWith("http");
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={link.label}
                    title={link.handle ? `${link.label} (${link.handle})` : link.label}
                    className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6D9FF] bg-[#FFFFFF] text-[#5B21B6] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#5B21B6] hover:border-[#5B21B6] hover:text-[#FFFFFF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 dark:text-[#E6D9FF] dark:hover:bg-[#8B5CF6] dark:hover:border-[#8B5CF6] dark:hover:text-[#FFFFFF]"
                  >
                    <SocialIcon iconKey={link.iconKey} className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </motion.div>

          {/* RIGHT: Real Studio Portrait inside Lavender Abstract Backdrop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[440px] aspect-[4/4.3] flex items-end justify-center">
              {/* Outer decorative ring */}
              <div className="pointer-events-none absolute inset-x-3 bottom-4 top-8 rounded-full border border-dashed border-[#8B5CF6]/35 dark:border-[#E6D9FF]/25" />

              {/* Abstract layered purple/lavender circular glow */}
              <div className="pointer-events-none absolute bottom-6 h-[80%] w-[86%] rounded-full bg-gradient-to-tr from-[#E6D9FF] via-[#F3EEFF] to-[#8B5CF6]/25 dark:from-[#5B21B6]/55 dark:via-[#24113F] dark:to-[#8B5CF6]/40 shadow-inner" />
              <div className="pointer-events-none absolute bottom-10 right-6 h-[64%] w-[68%] rounded-full bg-gradient-to-br from-[#8B5CF6]/45 via-[#5B21B6]/20 to-[#E6D9FF]/60 dark:from-[#8B5CF6]/50 dark:via-[#5B21B6]/35 dark:to-[#24113F]/70 blur-[1px]" />

              {/* Small decorative floating accents */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute top-10 left-4 h-5 w-5 rounded-full bg-[#8B5CF6]/80 shadow-md"
              />
              <motion.div
                animate={{ y: [0, 7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                className="pointer-events-none absolute top-24 right-2 h-3.5 w-3.5 rounded-full bg-[#5B21B6] dark:bg-[#E6D9FF]"
              />
              <div className="pointer-events-none absolute bottom-20 left-2 h-10 w-10 rounded-2xl rotate-12 border border-[#8B5CF6]/30 bg-[#FFFFFF]/70 dark:bg-[#24113F]/70 backdrop-blur-sm" />

              {/* Actual Muhammad Shoaib Portrait (transparent cutout!) */}
              <div className="relative z-10 w-[86%] h-[94%] flex items-end justify-center overflow-hidden rounded-b-[42px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.portraitUrl}
                  alt={profile.fullName}
                  className="h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_18px_28px_rgba(36,17,63,0.22)]"
                />
              </div>

              {/* Floating quote card (right top) */}
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45, duration: 0.5 }}
                className="hidden sm:flex flex-col gap-1 absolute top-14 -right-2 xl:-right-6 z-20 max-w-[168px] rounded-2xl glass-card p-3.5"
              >
                <Quote className="h-4 w-4 text-[#8B5CF6]" />
                <p className="text-xs font-semibold leading-snug text-[#24113F] dark:text-[#FFFFFF]">
                  {profile.heroQuote}
                </p>
              </motion.div>

              {/* Floating credential pill (bottom left) */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.5 }}
                className="absolute bottom-6 left-0 sm:-left-4 z-20 flex items-center gap-2.5 rounded-2xl glass-card px-3.5 py-2.5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#24113F] dark:bg-[#8B5CF6] text-[#FFFFFF]">
                  <Award className="h-4 w-4 text-[#E6D9FF] dark:text-[#FFFFFF]" />
                </span>
                <div className="leading-tight">
                  <p className="text-[11px] font-bold text-[#171126] dark:text-[#FFFFFF]">
                    Google Cybersecurity
                  </p>
                  <p className="text-[10px] font-medium text-[#5B21B6] dark:text-[#E6D9FF]">
                    9-Course Certified
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Glassmorphic Stats Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-10 sm:mt-12 rounded-3xl glass-card p-2 sm:p-3"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E6D9FF] dark:divide-[#E6D9FF]/15">
            {statsItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3.5 px-4 py-4 sm:px-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F3EEFF] text-[#5B21B6] border border-[#E6D9FF] dark:bg-[#8B5CF6]/20 dark:text-[#E6D9FF] dark:border-[#8B5CF6]/35">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-extrabold text-[#24113F] dark:text-[#FFFFFF] leading-none">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#171126]/65 dark:text-[#E6D9FF]/70 truncate">
                      {item.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
