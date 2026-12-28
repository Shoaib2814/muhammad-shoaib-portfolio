"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { FileDropzone } from "@/components/admin/FileDropzone";
import { useToast } from "@/components/ui/toast";

interface ProfilePayload {
  fullName: string;
  displayFirst: string;
  displayMiddle: string;
  displayLast: string;
  shortMonogram: string;
  eyebrow: string;
  roleLine: string;
  tagline: string;
  heroQuote: string;
  bio: string;
  careerObjective: string;
  specialization: string;
  availability: string;
  targetRoles: string;
  location: string;
  email: string;
  phone: string;
  graduationYear: string;
  portraitUrl: string;
  avatarUrl: string;
}

export default function AdminProfilePage() {
  const { notify } = useToast();
  const router = useRouter();
  const [form, setForm] = useState<ProfilePayload | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/profile");
      const j = (await res.json()) as { profile?: ProfilePayload };
      if (j.profile) setForm(j.profile);
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify({ title: "Save failed", description: j.error, kind: "error" });
        return;
      }
      notify({
        title: "Profile updated",
        description: "Hero and About sections now show your latest edits.",
        kind: "success",
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (!form) {
    return (
      <div className="p-16 flex justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Profile Settings
          </h1>
          <p className="text-sm text-[#171126]/65">
            Update hero headline, portrait photo, bio, contact info, and availability.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-6 py-2.5 text-xs font-semibold text-[#FFFFFF] btn-purple-shadow cursor-pointer self-start"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 space-y-4 shadow-sm">
            <h2 className="font-display text-sm font-bold text-[#5B21B6] uppercase tracking-wider">
              Hero Portrait
            </h2>
            <div className="mx-auto w-44 h-52 rounded-2xl bg-[#F3EEFF] border border-[#E6D9FF] flex items-end justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.portraitUrl}
                alt={form.fullName}
                className="h-full w-auto object-contain"
              />
            </div>
            <FileDropzone
              folder="images"
              accept="image/png,image/jpeg,image/webp"
              label="Replace Portrait Image"
              hint="PNG cutout recommended"
              registerMedia
              category="Profile"
              onUploaded={(f) => setForm({ ...form, portraitUrl: f.publicUrl })}
            />
          </div>

          <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 space-y-4 shadow-sm">
            <h2 className="font-display text-sm font-bold text-[#5B21B6] uppercase tracking-wider">
              Admin Avatar
            </h2>
            <div className="mx-auto h-24 w-24 rounded-full overflow-hidden border-2 border-[#E6D9FF] bg-[#F3EEFF]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.avatarUrl}
                alt={form.fullName}
                className="h-full w-full object-cover"
              />
            </div>
            <FileDropzone
              folder="images"
              accept="image/png,image/jpeg,image/webp"
              label="Replace Avatar"
              onUploaded={(f) => setForm({ ...form, avatarUrl: f.publicUrl })}
            />
          </div>
        </div>

        <div className="lg:col-span-8 rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Full Name</span>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Monogram</span>
              <input
                required
                value={form.shortMonogram}
                onChange={(e) => setForm({ ...form, shortMonogram: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Hero First Word</span>
              <input
                required
                value={form.displayFirst}
                onChange={(e) => setForm({ ...form, displayFirst: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Hero Highlight Word</span>
              <input
                required
                value={form.displayMiddle}
                onChange={(e) => setForm({ ...form, displayMiddle: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Hero Last Word</span>
              <input
                required
                value={form.displayLast}
                onChange={(e) => setForm({ ...form, displayLast: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Graduation Year</span>
              <input
                required
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#24113F]">Phone / WhatsApp</span>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Location</span>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Role Headline</span>
            <input
              required
              value={form.roleLine}
              onChange={(e) => setForm({ ...form, roleLine: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Hero Tagline</span>
            <input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Hero Floating Quote</span>
            <input
              required
              value={form.heroQuote}
              onChange={(e) => setForm({ ...form, heroQuote: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Professional Bio</span>
            <textarea
              required
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Career Objective</span>
            <textarea
              required
              rows={3}
              value={form.careerObjective}
              onChange={(e) => setForm({ ...form, careerObjective: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Target Roles</span>
            <input
              required
              value={form.targetRoles}
              onChange={(e) => setForm({ ...form, targetRoles: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#24113F]">Availability Banner</span>
            <input
              required
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
              className="w-full rounded-xl border border-[#E6D9FF] bg-[#F3EEFF]/40 px-3.5 py-2.5 text-sm"
            />
          </label>
        </div>
      </div>
    </form>
  );
}
