"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/toast";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { notify } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rawNext = params.get("next") || "/admin";
  const safeNext = rawNext.startsWith("/admin") && !rawNext.startsWith("/admin/login")
    ? rawNext
    : "/admin";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "Invalid email or password.");
        return;
      }
      notify({
        title: "Welcome back!",
        description: "Signed into the protected admin workspace.",
        kind: "success",
      });
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="w-full max-w-md space-y-4"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B21B6] dark:text-[#E6D9FF] hover:text-[#24113F] dark:hover:text-[#FFFFFF] transition"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to public portfolio
      </Link>

      <div className="rounded-3xl border border-[#E6D9FF] dark:border-[#8B5CF6]/35 bg-[#FFFFFF] dark:bg-[#24113F] p-6 sm:p-7 shadow-xl space-y-5">
        <div className="space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#24113F] dark:bg-[#8B5CF6] text-[#E6D9FF] dark:text-[#FFFFFF] shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#171126] dark:text-[#FFFFFF]">
            Admin Portal Sign In
          </h1>
          <p className="text-sm text-[#171126]/65 dark:text-[#E6D9FF]/75">
            Protected owner-only access. Sessions use HTTP-only secure cookies backed by PostgreSQL.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-[#5B21B6]/40 bg-[#24113F] dark:bg-[#171126] dark:border-[#8B5CF6] px-4 py-3 text-xs font-medium text-[#E6D9FF]"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
              Admin Email
            </span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@domain.com"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#171126] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 py-3 pl-10 pr-4 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#171126] focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
              Password
            </span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
              <input
                type={showPw ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#171126] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 py-3 pl-10 pr-11 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#171126] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPw ? "Hide password" : "Show password"}
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5B21B6] dark:text-[#E6D9FF] hover:bg-[#F3EEFF] dark:hover:bg-[#5B21B6]/35 cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] py-3.5 text-sm font-semibold text-[#FFFFFF] btn-purple-shadow transition hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Sign In to Dashboard
              </>
            )}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
