import { z } from "zod";

export const createProjectSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Project name is required")
        .max(100, "Project name cannot exceed 100 characters"),

    description: z.string()
        .trim()
        .max(500)
        .default("")
}).strict();

export const updateProjectSchema = z.object({
    name: z.string()
        .trim()
        .min(1)
        .max(100)
        .optional(),

    description: z.string()
        .trim()
        .max(500)
        .optional()
}).strict().refine(
    data => Object.keys(data).length > 0,
    "At least one field must be provided"
);