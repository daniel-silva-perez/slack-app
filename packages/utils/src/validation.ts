import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const RegisterSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username can only contain letters, numbers, underscores, and hyphens"
    ),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  displayName: z.string().optional(),
});

export const WorkspaceSchema = z.object({
  name: z
    .string()
    .min(1, "Workspace name is required")
    .max(100, "Workspace name is too long"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(50, "Slug is too long")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
});

export const ChannelSchema = z.object({
  name: z
    .string()
    .min(1, "Channel name is required")
    .max(80, "Channel name is too long")
    .regex(/^[a-z0-9_-]+$/, "Channel name can only contain lowercase letters, numbers, underscores, and hyphens"),
  type: z.enum(["public", "private", "dm"]).default("public"),
});

export const MessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(4000, "Message is too long"),
  parentId: z.string().optional(),
});

export const CreateRepoSchema = z.object({
  name: z
    .string()
    .min(1, "Repository name is required")
    .max(100, "Repository name is too long")
    .regex(/^[a-zA-Z0-9_.-]+$/, "Invalid repository name"),
  description: z.string().max(500).optional(),
  isPrivate: z.boolean().default(false),
  initializeReadme: z.boolean().default(true),
});

export const CreateIssueSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  body: z.string().optional(),
  labels: z.array(z.string()).default([]),
});

export const CreatePRSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  body: z.string().optional(),
  headBranch: z.string().min(1, "Head branch is required"),
  baseBranch: z.string().min(1, "Base branch is required"),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type WorkspaceInput = z.infer<typeof WorkspaceSchema>;
export type ChannelInput = z.infer<typeof ChannelSchema>;
export type MessageInput = z.infer<typeof MessageSchema>;
export type CreateRepoInput = z.infer<typeof CreateRepoSchema>;
export type CreateIssueInput = z.infer<typeof CreateIssueSchema>;
export type CreatePRInput = z.infer<typeof CreatePRSchema>;
