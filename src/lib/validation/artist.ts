import { z } from "zod";

export const artistProfileSchema = z.object({
  artistName: z.string().trim().min(1).max(255),
  legalName: z.string().trim().max(255).optional(),
  phone: z.string().trim().max(50).optional(),
  country: z.string().regex(/^[A-Z]{2}$/),
});

export const supportRequestSchema = z.object({
  category: z.enum(["release", "account", "payment", "other"]),
  subject: z.string().trim().min(1).max(255),
  message: z.string().trim().min(1).max(5000),
});
