import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck, Lock, Database, Layers } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getSessionUser();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F3EEFF] dark:bg-[#171126] transition-colors duration-200">
      {/* Left Branded Dark Purple Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#24113F] p-10 text-[#FFFFFF] relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#8B5CF6]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#5B21B6]/45 blur-3xl" />

        <div className="relative flex items-center justify-between">
          <div className="font-display text-3xl font-extrabold tracking-tight">
            MS<span className="text-[#8B5CF6]">.</span>
          </div>
          <span className="rounded-full bg-[#FFFFFF]/10 border border-[#E6D9FF]/20 px-3.5 py-1 text-[11px] font-semibold text-[#E6D9FF]">
            Protected Admin Area
          </span>
        </div>

        <div className="relative space-y-6">
          <h2 className="font-display text-4xl font-extrabold leading-tight">
            Manage your entire portfolio from one secure workspace.
          </h2>
          <p className="text-sm text-[#E6D9FF]/80 leading-relaxed max-w-md">
            Create projects, curate case-study galleries, publish journey stories, upload videos or your latest CV PDF, and respond to incoming messages—all reflected instantaneously on the live portfolio.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: Lock, text: "Scrypt password hashing & revocable DB sessions" },
              { icon: ShieldCheck, text: "Strict CSRF origin checks & Zod validation" },
              { icon: Database, text: "Real-time PostgreSQL persistence via Prisma ORM" },
              { icon: Layers, text: "Unified drag-and-drop media & resume storage" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="flex items-center gap-3 text-xs font-medium text-[#E6D9FF]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#8B5CF6]/25 border border-[#8B5CF6]/40 text-[#FFFFFF]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative text-xs text-[#E6D9FF]/55">
          Only authorized portfolio owner credentials are permitted.
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="relative lg:col-span-7 flex items-center justify-center p-5 sm:p-8 hero-surface">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle variant="surface" showLabel />
        </div>
        <Suspense
          fallback={
            <div className="h-96 w-full max-w-md rounded-3xl bg-[#FFFFFF] border border-[#E6D9FF] animate-pulse" />
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
