import React from "react";
import Link from "next/link";
import { Download, ShieldCheck } from "lucide-react";
import { SocialIcon } from "@/components/ui/social-icon";
import { isSafeHref } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

export function Footer({ data }: { data: PublicPortfolioData }) {
  const monogram = (data.profile?.shortMonogram || "MS.").replace(/\.$/, "");
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#24113F] text-[#FFFFFF] border-t border-[#8B5CF6]/20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-sm">
            <a
              href="#home"
              className="font-display text-2xl font-extrabold tracking-tight"
            >
              {monogram}
              <span className="text-[#8B5CF6]">.</span>
            </a>
            <p className="text-xs text-[#E6D9FF]/75 leading-relaxed">
              {data.profile?.fullName || "Muhammad Shoaib Arain"} —{" "}
              {data.profile?.roleLine}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#E6D9FF]/85">
            <a href="#about" className="hover:text-[#FFFFFF] transition">
              About
            </a>
            <a href="#skills" className="hover:text-[#FFFFFF] transition">
              Skills
            </a>
            <a href="#experience" className="hover:text-[#FFFFFF] transition">
              Experience
            </a>
            <a href="#projects" className="hover:text-[#FFFFFF] transition">
              Projects
            </a>
            <a href="#journey" className="hover:text-[#FFFFFF] transition">
              Journey
            </a>
            {data.hasActiveResume && (
              <a
                href="/api/resume/download"
                className="inline-flex items-center gap-1 hover:text-[#FFFFFF] transition"
              >
                <Download className="h-3.5 w-3.5 text-[#8B5CF6]" />
                CV
              </a>
            )}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-[#E6D9FF] hover:text-[#FFFFFF] transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#8B5CF6]" />
              Admin
            </Link>
          </div>

          <div className="flex items-center gap-2">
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6D9FF]/20 bg-[#FFFFFF]/8 text-[#E6D9FF] hover:bg-[#8B5CF6] hover:border-[#8B5CF6] hover:text-[#FFFFFF] transition"
                >
                  <SocialIcon iconKey={link.iconKey} className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E6D9FF]/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#E6D9FF]/60">
          <p>
            © {year} {data.profile?.fullName || "Muhammad Shoaib Arain"}. All rights reserved.
          </p>
          <p>Crafted with Next.js, TypeScript, Tailwind CSS, Prisma & PostgreSQL.</p>
        </div>
      </div>
    </footer>
  );
}
