import { z } from "zod";
import {
  severitySchema,
  bugCategorySchema,
} from "@/lib/validations/ai-analysis";

export const ticketStatusSchema = z.enum([
  "NEW",
  "TRIAGED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
]);

export const ticketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(150, "Title must be 150 characters or fewer"),

  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(10_000, "Description must be 10,000 characters or fewer"),

  expectedBehavior: z.string().trim().max(5_000).optional(),

  actualBehavior: z.string().trim().max(5_000).optional(),

  stepsToReproduce: z.string().trim().max(10_000).optional(),

  environment: z.string().trim().max(2_000).optional(),

  errorMessage: z.string().trim().max(10_000).optional(),

  severity: severitySchema,

  category: bugCategorySchema,

  status: ticketStatusSchema,
});

export type TicketInput = z.infer<typeof ticketSchema>;
export type TicketStatus = z.infer<typeof ticketStatusSchema>;
export const ticketUpdateSchema = ticketSchema.omit({
  status: true,
});

export type TicketUpdateInput = z.infer<
  typeof ticketUpdateSchema
>;