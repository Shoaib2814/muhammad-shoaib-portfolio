"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Rocket,
  Search,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { SocialIcon } from "@/components/ui/social-icon";
import { isSafeHref } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

type ProjectItem = PublicPortfolioData["projects"][number];

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const [scope, setScope] = useState<"FEATURED" | "ALL">("FEATURED");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const categories = useMemo(() => {
    const base = scope === "FEATURED" ? projects.filter((p) => p.isFeatured) : projects;
    return Array.from(new Set(base.map((p) => p.category)));
  }, [projects, scope]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (scope === "FEATURED" && !p.isFeatured) return false;
      if (selectedCategory !== "ALL" && p.category !== selectedCategory) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.shortDesc.toLowerCase().includes(q) &&
        !p.techStack.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [projects, scope, selectedCategory, search]);

  const activeImages = useMemo(() => {
    if (!activeProject) return [];
    if (activeProject.images.length > 0) return activeProject.images;
    return [
      {
        id: "cover",
        url: activeProject.thumbnailUrl,
        alt: activeProject.title,
        caption: activeProject.subtitle,
      },
    ];
  }, [activeProject]);

  useEffect(() => {
    if (!activeProject) return;
    setGalleryIdx(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
      if (e.key === "ArrowRight" && activeImages.length > 1) {
        setGalleryIdx((i) => (i + 1) % activeImages.length);
      }
      if (e.key === "ArrowLeft" && activeImages.length > 1) {
        setGalleryIdx((i) => (i - 1 + activeImages.length) % activeImages.length);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [activeProject, activeImages.length]);

  const featuredCount = projects.filter((p) => p.isFeatured).length;

  return (
    <section
      id="projects"
      className="relative py-20 sm:py-24 bg-[#F3EEFF]/60 border-y border-[#E6D9FF] dark:bg-[#24113F]/55 dark:border-[#E6D9FF]/12 transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
              <Rocket className="h-3.5 w-3.5" />
              <span>Featured Projects</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF]">
              Innovative solutions I&apos;ve built
            </h2>
            <p className="text-[15px] text-[#171126]/70 dark:text-[#E6D9FF]/75">
              Explore case studies spanning Edge AI surveillance, enterprise pharmacy ERP & POS, trilingual web craft, vector RAG pipelines, and voice-first desktop automation.
            </p>
          </div>

          {/* Scope switcher */}
          <div className="inline-flex rounded-full bg-[#FFFFFF] border border-[#E6D9FF] dark:bg-[#171126] dark:border-[#E6D9FF]/18 p-1 self-start md:self-auto shadow-sm">
            <button
              type="button"
              onClick={() => {
                setScope("FEATURED");
                setSelectedCategory("ALL");
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                scope === "FEATURED"
                  ? "bg-[#5B21B6] text-[#FFFFFF] dark:bg-[#8B5CF6]"
                  : "text-[#171126]/75 hover:text-[#5B21B6] dark:text-[#E6D9FF]/75 dark:hover:text-[#FFFFFF]"
              }`}
            >
              Flagship ({featuredCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setScope("ALL");
                setSelectedCategory("ALL");
              }}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                scope === "ALL"
                  ? "bg-[#5B21B6] text-[#FFFFFF] dark:bg-[#8B5CF6]"
                  : "text-[#171126]/75 hover:text-[#5B21B6] dark:text-[#E6D9FF]/75 dark:hover:text-[#FFFFFF]"
              }`}
            >
              All Projects ({projects.length})
            </button>
          </div>
        </div>

        {/* Category filter & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-[#24113F] text-[#FFFFFF] dark:bg-[#8B5CF6]"
                  : "bg-[#FFFFFF] text-[#171126]/75 border border-[#E6D9FF] hover:border-[#8B5CF6] dark:bg-[#171126] dark:text-[#E6D9FF] dark:border-[#E6D9FF]/18"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#24113F] text-[#FFFFFF] dark:bg-[#8B5CF6]"
                    : "bg-[#FFFFFF] text-[#171126]/75 border border-[#E6D9FF] hover:border-[#8B5CF6] dark:bg-[#171126] dark:text-[#E6D9FF] dark:border-[#E6D9FF]/18"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or stack..."
              aria-label="Search projects"
              className="w-full rounded-full border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 py-2.5 pl-10 pr-4 text-sm text-[#171126] placeholder:text-[#171126]/45 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        {/* Projects Bento Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/18 p-12 text-center">
            <p className="font-display text-lg font-bold text-[#24113F] dark:text-[#FFFFFF]">
              No projects match your current filters
            </p>
            <button
              type="button"
              onClick={() => {
                setScope("ALL");
                setSelectedCategory("ALL");
                setSearch("");
              }}
              className="mt-4 rounded-full bg-[#F3EEFF] dark:bg-[#5B21B6] px-5 py-2 text-xs font-semibold text-[#5B21B6] dark:text-[#FFFFFF]"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project, idx) => {
                // First two featured cards span wider (3+3 = 2-up big showcase), next three span 2+2+2 = 3-up!
                const spanClass =
                  scope === "FEATURED" && selectedCategory === "ALL" && !search
                    ? idx < 2
                      ? "lg:col-span-3"
                      : "lg:col-span-2"
                    : "lg:col-span-2";

                return (
                  <motion.article
                    layout
                    key={project.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.32, delay: idx * 0.04 }}
                    className={`group flex flex-col overflow-hidden rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/15 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[#8B5CF6] hover:soft-purple-shadow ${spanClass}`}
                  >
                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => setActiveProject(project)}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3EEFF] dark:bg-[#24113F] text-left cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={project.thumbnailUrl}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#24113F]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                        <span className="rounded-full bg-[#24113F]/90 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-[#FFFFFF]">
                          {project.category}
                        </span>
                        {project.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] shadow-sm">
                            <Star className="h-3 w-3 fill-current" />
                            Flagship
                          </span>
                        )}
                      </div>

                      {project.images.length > 1 && (
                        <span className="absolute bottom-3.5 right-3.5 rounded-full bg-[#FFFFFF]/92 px-2.5 py-1 text-[10px] font-bold text-[#24113F] shadow">
                          {project.images.length} photos
                        </span>
                      )}
                    </button>

                    {/* Content */}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#171126] dark:text-[#FFFFFF] leading-snug group-hover:text-[#5B21B6] dark:group-hover:text-[#E6D9FF] transition-colors">
                          {project.title}
                        </h3>
                        <span className="shrink-0 text-xs font-semibold text-[#8B5CF6]">
                          {project.period}
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm text-[#171126]/70 dark:text-[#E6D9FF]/75 leading-relaxed line-clamp-3">
                        {project.shortDesc}
                      </p>

                      {/* Tech badges */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6] dark:text-[#E6D9FF]"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 5 && (
                          <span className="rounded-full bg-[#E6D9FF]/60 dark:bg-[#5B21B6]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#24113F] dark:text-[#FFFFFF]">
                            +{project.techStack.length - 5}
                          </span>
                        )}
                      </div>

                      <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#F3EEFF] dark:border-[#E6D9FF]/12">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B21B6] dark:text-[#E6D9FF] hover:text-[#24113F] dark:hover:text-[#8B5CF6] transition cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          {isSafeHref(project.githubUrl) && (
                            <a
                              href={project.githubUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6D9FF] dark:border-[#E6D9FF]/20 text-[#5B21B6] dark:text-[#E6D9FF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition"
                            >
                              <SocialIcon iconKey="github" className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {isSafeHref(project.liveUrl) && (
                            <a
                              href={project.liveUrl!}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} Live Demo`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6D9FF] dark:border-[#E6D9FF]/20 text-[#5B21B6] dark:text-[#E6D9FF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Rich Case Study Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#24113F]/75 backdrop-blur-sm p-3 sm:p-6"
            onClick={() => setActiveProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#171126] border border-[#E6D9FF] dark:border-[#8B5CF6]/35 shadow-2xl"
            >
              {/* Modal top bar */}
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#FFFFFF]/95 dark:bg-[#24113F]/95 backdrop-blur-md px-6 py-4">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
                    <Layers className="h-3.5 w-3.5" />
                    {activeProject.category} • {activeProject.period}
                  </span>
                  <h3
                    id="case-study-title"
                    className="font-display text-lg sm:text-xl font-extrabold text-[#171126] dark:text-[#FFFFFF] truncate"
                  >
                    {activeProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  aria-label="Close case study modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3EEFF] dark:bg-[#8B5CF6]/25 text-[#24113F] dark:text-[#FFFFFF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-7">
                {/* Interactive Image Gallery */}
                <div className="space-y-3">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#F3EEFF] dark:bg-[#24113F]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeImages[galleryIdx]?.url || activeProject.thumbnailUrl}
                      alt={activeImages[galleryIdx]?.alt || activeProject.title}
                      className="h-full w-full object-cover"
                    />
                    {activeImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryIdx(
                              (i) => (i - 1 + activeImages.length) % activeImages.length
                            )
                          }
                          aria-label="Previous image"
                          className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#24113F]/85 text-[#FFFFFF] hover:bg-[#8B5CF6] transition cursor-pointer"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryIdx((i) => (i + 1) % activeImages.length)
                          }
                          aria-label="Next image"
                          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#24113F]/85 text-[#FFFFFF] hover:bg-[#8B5CF6] transition cursor-pointer"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {activeImages[galleryIdx]?.caption && (
                    <p className="text-xs text-[#171126]/65 dark:text-[#E6D9FF]/70 italic">
                      {activeImages[galleryIdx].caption}
                    </p>
                  )}

                  {activeImages.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                      {activeImages.map((img, i) => (
                        <button
                          key={img.id || i}
                          type="button"
                          onClick={() => setGalleryIdx(i)}
                          className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                            i === galleryIdx
                              ? "border-[#5B21B6] dark:border-[#8B5CF6] ring-2 ring-[#E6D9FF] dark:ring-[#8B5CF6]/35"
                              : "border-[#E6D9FF] dark:border-[#E6D9FF]/20 opacity-70 hover:opacity-100"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img.url}
                            alt={img.alt}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Role + Subtitle */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F3EEFF] dark:bg-[#24113F] border border-[#E6D9FF] dark:border-[#8B5CF6]/30 p-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF]">
                      Role
                    </p>
                    <p className="text-sm font-semibold text-[#171126] dark:text-[#FFFFFF]">
                      {activeProject.role}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {isSafeHref(activeProject.githubUrl) && (
                      <a
                        href={activeProject.githubUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#24113F] dark:bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#5B21B6] dark:hover:bg-[#8B5CF6] transition"
                      >
                        <SocialIcon iconKey="github" className="h-3.5 w-3.5" />
                        <span>View on GitHub</span>
                      </a>
                    )}
                    {isSafeHref(activeProject.liveUrl) && (
                      <a
                        href={activeProject.liveUrl!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#5B21B6] transition"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Preview</span>
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-[15px] leading-relaxed text-[#171126]/80 dark:text-[#E6D9FF]/85">
                  {activeProject.shortDesc}
                </p>

                {/* Structured Case Study Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeProject.problem && (
                    <div className="rounded-2xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/70 dark:border-[#E6D9FF]/15 p-5 space-y-2">
                      <h4 className="font-display text-sm font-bold text-[#5B21B6] dark:text-[#E6D9FF] uppercase tracking-wider">
                        Challenge / Problem
                      </h4>
                      <p className="text-sm text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                        {activeProject.problem}
                      </p>
                    </div>
                  )}
                  {activeProject.solution && (
                    <div className="rounded-2xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#24113F]/70 dark:border-[#E6D9FF]/15 p-5 space-y-2">
                      <h4 className="font-display text-sm font-bold text-[#5B21B6] dark:text-[#E6D9FF] uppercase tracking-wider">
                        Solution
                      </h4>
                      <p className="text-sm text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                        {activeProject.solution}
                      </p>
                    </div>
                  )}
                  {activeProject.architecture && (
                    <div className="rounded-2xl border border-[#E6D9FF] bg-[#F3EEFF]/50 dark:bg-[#24113F] dark:border-[#8B5CF6]/25 p-5 space-y-2">
                      <h4 className="font-display text-sm font-bold text-[#24113F] dark:text-[#FFFFFF] uppercase tracking-wider">
                        Architecture & Engineering
                      </h4>
                      <p className="text-sm text-[#171126]/75 dark:text-[#E6D9FF]/80 leading-relaxed">
                        {activeProject.architecture}
                      </p>
                    </div>
                  )}
                  {activeProject.impact && (
                    <div className="rounded-2xl border border-[#8B5CF6]/30 bg-gradient-to-br from-[#F3EEFF] to-[#E6D9FF]/60 dark:from-[#5B21B6]/35 dark:to-[#24113F] p-5 space-y-2">
                      <h4 className="font-display text-sm font-bold text-[#24113F] dark:text-[#FFFFFF] uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#5B21B6] dark:text-[#E6D9FF]" />
                        Impact & Outcome
                      </h4>
                      <p className="text-sm text-[#171126]/80 dark:text-[#E6D9FF]/90 leading-relaxed">
                        {activeProject.impact}
                      </p>
                    </div>
                  )}
                </div>

                {/* Tech Stack */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF]">
                    Technology Stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeProject.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1.5 text-xs font-semibold text-[#24113F] dark:text-[#FFFFFF]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
