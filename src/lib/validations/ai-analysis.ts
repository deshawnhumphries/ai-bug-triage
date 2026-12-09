import { z } from "zod";

export const severitySchema = z.enum([
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
]);

export const bugCategorySchema = z.enum([
  "UI_UX",
  "FUNCTIONAL",
  "PERFORMANCE",
  "SECURITY",
  "API_INTEGRATION",
  "DATABASE",
  "AUTHENTICATION_AUTHORIZATION",
  "INFRASTRUCTURE_DEPLOYMENT",
  "COMPATIBILITY",
  "OTHER",
]);

export const aiAnalysisSchema = z.object({
  severity: severitySchema,

  category: bugCategorySchema,

  suggestedTitle: z
    .string()
    .min(5)
    .max(150),

  suggestedDescription: z
    .string()
    .min(20)
    .max(10_000),

  suggestedSteps: z
    .string()
    .max(10_000)
    .nullable(),

  missingInformation: z
    .array(z.string().max(500))
    .max(20),

  severityReasoning: z
    .string()
    .min(10)
    .max(5_000),

  categoryReasoning: z
    .string()
    .min(10)
    .max(5_000),

  analysisSummary: z
    .string()
    .min(10)
    .max(5_000),

  confidenceScore: z
    .number()
    .min(0)
    .max(1)
    .nullable(),
});

export type AIAnalysisOutput = z.infer<typeof aiAnalysisSchema>;
export type Severity = z.infer<typeof severitySchema>;
export type BugCategory = z.infer<typeof bugCategorySchema>;