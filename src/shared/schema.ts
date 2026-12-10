import { z } from "zod";

export type BlogPost = {
  id: string; title: string; slug: string; excerpt: string; content: string;
  coverImage: string | null; tags: string[] | null; published: boolean;
  publishedAt: Date | string | null; createdAt: Date | string;
};
export type Career = {
  id: string; title: string; slug: string; type: string; location: string; description: string;
  responsibilities: string[] | null; requirements: string[] | null; published: boolean; createdAt: Date | string;
};
export type TeamMember = {
  id: string; name: string; role: string; description: string; imageUrl: string | null;
  displayOrder: string; linkedinUrl: string | null; twitterUrl: string | null;
  instagramUrl: string | null; facebookUrl: string | null; websiteUrl: string | null;
};
export type PageMeta = {
  id: string; pageSlug: string; pageName: string; title: string | null; metaTitle: string | null;
  metaDescription: string | null; description: string | null; ogImage: string | null; keywords: string | null;
};
export type Faq = { id: string; question: string; answer: string; displayOrder: number; isActive: boolean; createdAt: Date | string };

export const insertContactMessageSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
