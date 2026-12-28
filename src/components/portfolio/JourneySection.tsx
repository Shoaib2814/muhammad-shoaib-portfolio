"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Play,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import {
  JOURNEY_CATEGORY_LABELS,
  getYouTubeEmbedUrl,
  isSafeHref,
} from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

type JourneyItem = PublicPortfolioData["journeyPosts"][number];

const TABS = ["ALL", "MILESTONE", "PROJECT", "EVENT", "PHOTO", "VIDEO"] as const;

export function JourneySection({ posts }: { posts: JourneyItem[] }) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("ALL");
  const [lightboxPost, setLightboxPost] = useState<JourneyItem | null>(null);

  const filtered = useMemo(() => {
    if (activeTab === "ALL") return posts;
    if (activeTab === "PHOTO") {
      return posts.filter(
        (p) => p.category === "PHOTO" || p.mediaType === "IMAGE"
      );
    }
    if (activeTab === "VIDEO") {
      return posts.filter(
        (p) =>
          p.category === "VIDEO" ||
          p.mediaType === "VIDEO" ||
          p.mediaType === "YOUTUBE"
      );
    }
    return posts.filter((p) => p.category === activeTab);
  }, [posts, activeTab]);

  const mediaPosts = useMemo(
    () => filtered.filter((p) => p.mediaType !== "NONE" && p.mediaUrl),
    [filtered]
  );

  useEffect(() => {
    if (!lightboxPost) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxPost(null);
      if (mediaPosts.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const cur = mediaPosts.findIndex((p) => p.id === lightboxPost.id);
        if (cur === -1) return;
        const next =
          e.key === "ArrowRight"
            ? (cur + 1) % mediaPosts.length
            : (cur - 1 + mediaPosts.length) % mediaPosts.length;
        setLightboxPost(mediaPosts[next]);
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxPost, mediaPosts]);

  return (
    <section
      id="journey"
      className="relative py-20 sm:py-24 bg-[#F3EEFF]/50 border-t border-[#E6D9FF] dark:bg-[#24113F]/50 dark:border-[#E6D9FF]/12 transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/35 px-3.5 py-1 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF]">
              <Compass className="h-3.5 w-3.5" />
              <span>Journey & Media Gallery</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171126] dark:text-[#FFFFFF]">
              Milestones, stories & visual moments
            </h2>
            <p className="text-[15px] text-[#171126]/70 dark:text-[#E6D9FF]/75">
              A chronological look at key academic achievements, internships, launches, photos, and project videos—managed live from the admin dashboard.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const label =
                tab === "ALL" ? "All" : JOURNEY_CATEGORY_LABELS[tab] || tab;
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#5B21B6] text-[#FFFFFF] btn-purple-shadow dark:bg-[#8B5CF6]"
                      : "bg-[#FFFFFF] text-[#171126]/75 border border-[#E6D9FF] hover:border-[#8B5CF6] hover:text-[#5B21B6] dark:bg-[#171126] dark:text-[#E6D9FF] dark:border-[#E6D9FF]/18"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/15 p-12 text-center space-y-3">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EEFF] dark:bg-[#24113F] text-[#8B5CF6]">
              {activeTab === "VIDEO" ? (
                <Video className="h-6 w-6" />
              ) : (
                <Camera className="h-6 w-6" />
              )}
            </span>
            <p className="font-display text-lg font-bold text-[#24113F] dark:text-[#FFFFFF]">
              No {activeTab === "ALL" ? "entries" : JOURNEY_CATEGORY_LABELS[activeTab]?.toLowerCase()} published yet
            </p>
            <p className="text-sm text-[#171126]/65 dark:text-[#E6D9FF]/70">
              Upload photos, videos, or YouTube embeds from the protected Admin Panel to populate this tab automatically.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((post, idx) => {
                const hasMedia = post.mediaType !== "NONE" && isSafeHref(post.mediaUrl);
                const isVideo =
                  post.mediaType === "VIDEO" || post.mediaType === "YOUTUBE";
                return (
                  <motion.article
                    layout
                    key={post.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, delay: idx * 0.03 }}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] dark:bg-[#171126] dark:border-[#E6D9FF]/15 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6] hover:soft-purple-shadow"
                  >
                    {hasMedia ? (
                      <button
                        type="button"
                        onClick={() => setLightboxPost(post)}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-[#24113F] cursor-pointer text-left"
                      >
                        {post.thumbnailUrl || post.mediaType === "IMAGE" ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={post.thumbnailUrl || post.mediaUrl!}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#24113F] to-[#5B21B6]">
                            <Video className="h-10 w-10 text-[#E6D9FF]" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#24113F]/60 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 rounded-full bg-[#FFFFFF]/92 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5B21B6]">
                          {JOURNEY_CATEGORY_LABELS[post.category] || post.category}
                        </span>
                        {isVideo && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#8B5CF6]/95 text-[#FFFFFF] shadow-xl ring-4 ring-[#FFFFFF]/35 transition group-hover:scale-110">
                              <Play className="h-6 w-6 fill-current ml-0.5" />
                            </span>
                          </span>
                        )}
                      </button>
                    ) : (
                      <div className="px-6 pt-6 flex items-center justify-between">
                        <span className="rounded-full bg-[#F3EEFF] border border-[#E6D9FF] dark:bg-[#24113F] dark:border-[#8B5CF6]/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5B21B6] dark:text-[#E6D9FF]">
                          {JOURNEY_CATEGORY_LABELS[post.category] || post.category}
                        </span>
                        <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#8B5CF6] mb-2">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {post.dateLabel}
                        </span>
                        {post.location && (
                          <span className="inline-flex items-center gap-1 text-[#171126]/55 dark:text-[#E6D9FF]/60">
                            <MapPin className="h-3.5 w-3.5 text-[#8B5CF6]" />
                            {post.location}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#171126] dark:text-[#FFFFFF] leading-snug">
                        {post.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#171126]/70 dark:text-[#E6D9FF]/75 leading-relaxed flex-1">
                        {post.summary}
                      </p>

                      <button
                        type="button"
                        onClick={() => setLightboxPost(post)}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#5B21B6] dark:text-[#E6D9FF] hover:text-[#24113F] dark:hover:text-[#8B5CF6] transition cursor-pointer self-start"
                      >
                        {isVideo
                          ? "Watch Video"
                          : hasMedia
                          ? "View Photo & Story"
                          : "Read Story"}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Lightbox / Video Player / Story Modal */}
      <AnimatePresence>
        {lightboxPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPost(null)}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[105] flex items-center justify-center bg-[#24113F]/82 backdrop-blur-sm p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-[#FFFFFF] dark:bg-[#171126] border border-[#E6D9FF] dark:border-[#8B5CF6]/35 shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#FFFFFF]/95 dark:bg-[#24113F]/95 px-6 py-4 backdrop-blur-md">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B5CF6]">
                    {JOURNEY_CATEGORY_LABELS[lightboxPost.category]} • {lightboxPost.dateLabel}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#171126] dark:text-[#FFFFFF]">
                    {lightboxPost.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxPost(null)}
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EEFF] dark:bg-[#8B5CF6]/25 text-[#24113F] dark:text-[#FFFFFF] hover:bg-[#5B21B6] hover:text-[#FFFFFF] transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {lightboxPost.mediaType === "YOUTUBE" &&
                  lightboxPost.mediaUrl &&
                  getYouTubeEmbedUrl(lightboxPost.mediaUrl) && (
                    <div className="aspect-video overflow-hidden rounded-2xl border border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#24113F]">
                      <iframe
                        src={getYouTubeEmbedUrl(lightboxPost.mediaUrl)!}
                        title={lightboxPost.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                {lightboxPost.mediaType === "VIDEO" &&
                  isSafeHref(lightboxPost.mediaUrl) && (
                    <div className="aspect-video overflow-hidden rounded-2xl border border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#24113F]">
                      <video
                        src={lightboxPost.mediaUrl!}
                        controls
                        preload="metadata"
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}

                {lightboxPost.mediaType === "IMAGE" &&
                  isSafeHref(lightboxPost.mediaUrl) && (
                    <div className="relative overflow-hidden rounded-2xl border border-[#E6D9FF] dark:border-[#E6D9FF]/15 bg-[#F3EEFF] dark:bg-[#24113F]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lightboxPost.mediaUrl!}
                        alt={lightboxPost.title}
                        className="max-h-[55vh] w-full object-contain mx-auto"
                      />
                      {mediaPosts.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const cur = mediaPosts.findIndex((p) => p.id === lightboxPost.id);
                              setLightboxPost(
                                mediaPosts[(cur - 1 + mediaPosts.length) % mediaPosts.length]
                              );
                            }}
                            aria-label="Previous media"
                            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#24113F]/85 text-[#FFFFFF] hover:bg-[#8B5CF6] transition cursor-pointer"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const cur = mediaPosts.findIndex((p) => p.id === lightboxPost.id);
                              setLightboxPost(mediaPosts[(cur + 1) % mediaPosts.length]);
                            }}
                            aria-label="Next media"
                            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-[#24113F]/85 text-[#FFFFFF] hover:bg-[#8B5CF6] transition cursor-pointer"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                        </>
                      )}
                    </div>
                  )}

                {lightboxPost.location && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF] bg-[#F3EEFF] dark:bg-[#24113F] px-3 py-1.5 rounded-full">
                    <MapPin className="h-3.5 w-3.5" />
                    {lightboxPost.location}
                  </p>
                )}

                <p className="text-[15px] leading-relaxed text-[#171126]/80 dark:text-[#E6D9FF]/85 whitespace-pre-line">
                  {lightboxPost.content}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
