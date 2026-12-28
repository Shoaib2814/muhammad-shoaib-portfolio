import { z } from "zod";
import { isSafeHref } from "./utils";

const optionalSafeUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || isSafeHref(v), {
    message: "URL must start with https://, http://, mailto:, tel:, or /",
  });

const requiredSafeUrl = z
  .string()
  .trim()
  .min(1, "URL is required")
  .refine((v) => isSafeHref(v), {
    message: "URL must start with https://, http://, mailto:, tel:, or /",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(160),
  password: z.string().min(1, "Password is required").max(200),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(160),
  subject: z.string().trim().min(2, "Subject is required").max(180),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  subtitle: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  shortDesc: z.string().trim().min(10).max(800),
  problem: z.string().trim().max(3000).optional().nullable(),
  solution: z.string().trim().max(4000).optional().nullable(),
  architecture: z.string().trim().max(4000).optional().nullable(),
  impact: z.string().trim().max(3000).optional().nullable(),
  role: z.string().trim().min(2).max(160),
  period: z.string().trim().min(2).max(80),
  techStack: z.array(z.string().trim().min(1).max(60)).min(1).max(30),
  thumbnailUrl: requiredSafeUrl,
  liveUrl: optionalSafeUrl,
  githubUrl: optionalSafeUrl,
  isFeatured: z.boolean().default(false),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  images: z
    .array(
      z.object({
        url: requiredSafeUrl,
        alt: z.string().trim().min(1).max(200),
        caption: z.string().trim().max(300).optional().nullable(),
        isCover: z.boolean().default(false),
        sortOrder: z.number().int().min(0).max(999).default(0),
      })
    )
    .optional(),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.enum([
    "LANGUAGES_BACKEND",
    "FRONTEND_MOBILE",
    "AI_ML_CV",
    "CYBERSECURITY",
    "HARDWARE_IOT_TOOLS",
  ]),
  level: z.enum(["Core", "Proficient", "Applied", "Working"]).default("Proficient"),
  description: z.string().trim().max(240).optional().nullable(),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(2).max(160),
  company: z.string().trim().min(2).max(160),
  location: z.string().trim().min(2).max(160),
  period: z.string().trim().min(2).max(100),
  type: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(5).max(1200),
  highlights: z.array(z.string().trim().min(2).max(400)).min(1).max(12),
  isCurrent: z.boolean().default(false),
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2).max(160),
  field: z.string().trim().min(2).max(160),
  institution: z.string().trim().min(2).max(200),
  location: z.string().trim().min(2).max(140),
  period: z.string().trim().min(2).max(80),
  grade: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(1200).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2).max(200),
  issuer: z.string().trim().min(2).max(200),
  year: z.string().trim().min(2).max(40),
  badgeLabel: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(1200).optional().nullable(),
  credentialUrl: optionalSafeUrl,
  credentialId: z.string().trim().max(120).optional().nullable(),
  modules: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const journeySchema = z.object({
  title: z.string().trim().min(2).max(180),
  category: z.enum(["MILESTONE", "PROJECT", "EVENT", "PHOTO", "VIDEO"]),
  dateLabel: z.string().trim().min(2).max(60),
  sortDate: z.string().optional(),
  summary: z.string().trim().min(5).max(500),
  content: z.string().trim().min(5).max(4000),
  location: z.string().trim().max(160).optional().nullable(),
  mediaType: z.enum(["NONE", "IMAGE", "VIDEO", "YOUTUBE"]).default("NONE"),
  mediaUrl: optionalSafeUrl,
  thumbnailUrl: optionalSafeUrl,
  status: z.enum(["PUBLISHED", "DRAFT"]).default("PUBLISHED"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const mediaSchema = z.object({
  title: z.string().trim().min(2).max(160),
  alt: z.string().trim().min(1).max(200),
  caption: z.string().trim().max(400).optional().nullable(),
  kind: z.enum(["IMAGE", "VIDEO", "YOUTUBE"]),
  category: z.string().trim().min(1).max(80).default("General"),
  url: requiredSafeUrl,
  thumbnailUrl: optionalSafeUrl,
  projectId: z.string().trim().optional().nullable(),
  journeyPostId: z.string().trim().optional().nullable(),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  displayFirst: z.string().trim().min(1).max(60),
  displayMiddle: z.string().trim().min(1).max(60),
  displayLast: z.string().trim().min(1).max(60),
  shortMonogram: z.string().trim().min(1).max(8),
  eyebrow: z.string().trim().min(2).max(80),
  roleLine: z.string().trim().min(2).max(200),
  tagline: z.string().trim().min(5).max(300),
  heroQuote: z.string().trim().min(3).max(200),
  bio: z.string().trim().min(20).max(4000),
  careerObjective: z.string().trim().min(20).max(4000),
  specialization: z.string().trim().min(2).max(120),
  availability: z.string().trim().min(2).max(240),
  targetRoles: z.string().trim().min(2).max(1000),
  location: z.string().trim().min(2).max(180),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(50),
  graduationYear: z.string().trim().min(4).max(20),
  portraitUrl: requiredSafeUrl,
  avatarUrl: requiredSafeUrl,
  sectorCards: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(400),
      })
    )
    .max(8)
    .optional(),
  strengths: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(5).max(400),
      })
    )
    .max(8)
    .optional(),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(2).max(40),
  label: z.string().trim().min(2).max(80),
  url: requiredSafeUrl,
  handle: z.string().trim().max(120).optional().nullable(),
  iconKey: z.string().trim().min(2).max(40),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).default(0),
});
