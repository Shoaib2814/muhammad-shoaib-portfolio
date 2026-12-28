"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import { SocialIcon } from "@/components/ui/social-icon";
import { useToast } from "@/components/ui/toast";
import { isSafeHref } from "@/lib/utils";
import type { PublicPortfolioData } from "@/lib/portfolio-data";

export function ContactSection({ data }: { data: PublicPortfolioData }) {
  const { notify } = useToast();
  const profile = data.profile;
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        notify({
          title: "Could not send message",
          description: json.error || "Please double-check the fields and try again.",
          kind: "error",
        });
        return;
      }
      setSubmitted(true);
      setForm({ name: "", email: "", subject: "", message: "", website: "" });
      notify({
        title: "Message sent!",
        description: "Thank you for reaching out. Muhammad Shoaib will respond soon.",
        kind: "success",
      });
    } catch {
      notify({
        title: "Network error",
        description: "Please try again in a moment.",
        kind: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="relative py-20 sm:py-24 bg-[#FFFFFF] dark:bg-[#171126] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-[36px] bg-[#24113F] p-6 sm:p-10 lg:p-14 border border-[#8B5CF6]/30 shadow-2xl"
        >
          {/* Decorative purple glow orbs */}
          <div className="pointer-events-none absolute -top-24 -right-20 h-80 w-80 rounded-full bg-[#8B5CF6]/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#5B21B6]/50 blur-3xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Direct Contact Info */}
            <div className="lg:col-span-5 space-y-7 text-[#FFFFFF]">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF]/10 border border-[#E6D9FF]/25 px-3.5 py-1 text-xs font-semibold text-[#E6D9FF]">
                  <Send className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  <span>Let&apos;s Connect</span>
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Have a project or role in mind?
                </h2>
                <p className="text-sm sm:text-[15px] text-[#E6D9FF]/85 leading-relaxed">
                  Reach out for Software Engineering, AI/ML & Backend roles, Cybersecurity collaborations, or freelance systems engineering. Messages save directly to my portfolio inbox.
                </p>
              </div>

              {/* Direct Contact Tiles */}
              <div className="space-y-3">
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3.5 rounded-2xl border border-[#E6D9FF]/20 bg-[#FFFFFF]/8 p-3.5 transition hover:bg-[#FFFFFF]/15 hover:border-[#8B5CF6]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6] text-[#FFFFFF]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E6D9FF]/70">
                        Email
                      </p>
                      <p className="text-sm font-semibold truncate">{profile.email}</p>
                    </div>
                  </a>
                )}

                {profile?.phone && (
                  <a
                    href={`https://wa.me/${profile.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 rounded-2xl border border-[#E6D9FF]/20 bg-[#FFFFFF]/8 p-3.5 transition hover:bg-[#FFFFFF]/15 hover:border-[#8B5CF6]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5B21B6] text-[#FFFFFF]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E6D9FF]/70">
                        WhatsApp / Phone
                      </p>
                      <p className="text-sm font-semibold">{profile.phone}</p>
                    </div>
                  </a>
                )}

                {profile?.location && (
                  <div className="flex items-center gap-3.5 rounded-2xl border border-[#E6D9FF]/15 bg-[#FFFFFF]/5 p-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFFFFF]/12 text-[#E6D9FF]">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E6D9FF]/70">
                        Location
                      </p>
                      <p className="text-sm font-medium text-[#E6D9FF]">
                        {profile.location}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                {data.socialLinks.map((link) => {
                  if (!isSafeHref(link.url)) return null;
                  const external = link.url.startsWith("http");
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E6D9FF]/25 bg-[#FFFFFF]/10 px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#8B5CF6] hover:border-[#8B5CF6]"
                    >
                      <SocialIcon iconKey={link.iconKey} className="h-3.5 w-3.5" />
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Right Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl bg-[#FFFFFF] dark:bg-[#171126] p-6 sm:p-8 border border-[#E6D9FF] dark:border-[#8B5CF6]/35 shadow-xl space-y-4"
              >
                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EEFF] dark:bg-[#24113F] text-[#5B21B6] dark:text-[#E6D9FF]">
                      <CheckCircle2 className="h-8 w-8" />
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-[#171126] dark:text-[#FFFFFF]">
                      Message received!
                    </h3>
                    <p className="max-w-md mx-auto text-sm text-[#171126]/70 dark:text-[#E6D9FF]/80">
                      Thank you for connecting. Your inquiry has been saved securely and I&apos;ll get back to you as soon as possible.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full bg-[#5B21B6] dark:bg-[#8B5CF6] px-6 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#24113F] transition cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="font-display text-xl font-bold text-[#171126] dark:text-[#FFFFFF]">
                      Send a direct message
                    </h3>

                    {/* Honeypot field hidden from real users */}
                    <input
                      type="text"
                      name="website"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
                          Full Name
                        </span>
                        <input
                          required
                          minLength={2}
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your name"
                          className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#24113F] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 px-4 py-3 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#24113F] focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
                          Email Address
                        </span>
                        <input
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#24113F] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 px-4 py-3 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#24113F] focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
                        Subject
                      </span>
                      <input
                        required
                        minLength={2}
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Project collaboration, opportunity, or question"
                        className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#24113F] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 px-4 py-3 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#24113F] focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#24113F] dark:text-[#E6D9FF]">
                        Message
                      </span>
                      <textarea
                        required
                        rows={4}
                        minLength={10}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell me about your project, role, or timeline..."
                        className="w-full resize-none rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/45 dark:bg-[#24113F] dark:border-[#E6D9FF]/20 dark:text-[#FFFFFF] dark:placeholder:text-[#E6D9FF]/45 px-4 py-3 text-sm text-[#171126] placeholder:text-[#171126]/40 focus:border-[#8B5CF6] focus:bg-[#FFFFFF] dark:focus:bg-[#24113F] focus:outline-none"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] btn-purple-shadow transition hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
