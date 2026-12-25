"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  ticketUpdateSchema,
  type TicketUpdateInput,
} from "@/lib/validations/ticket";

type TicketEditFormProps = {
  ticket: TicketUpdateInput;
  ticketId: string;
  onCancel: () => void;
};

const severityOptions = [
  { value: "CRITICAL", label: "Critical" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
] as const;

const categoryOptions = [
  { value: "UI_UX", label: "UI / UX" },
  { value: "FUNCTIONAL", label: "Functional" },
  { value: "PERFORMANCE", label: "Performance" },
  { value: "SECURITY", label: "Security" },
  { value: "API_INTEGRATION", label: "API / Integration" },
  { value: "DATABASE", label: "Database" },
  {
    value: "AUTHENTICATION_AUTHORIZATION",
    label: "Authentication / Authorization",
  },
  {
    value: "INFRASTRUCTURE_DEPLOYMENT",
    label: "Infrastructure / Deployment",
  },
  { value: "COMPATIBILITY", label: "Compatibility" },
  { value: "OTHER", label: "Other" },
] as const;

export function TicketEditForm({
  ticket,
  ticketId,
  onCancel,
}: TicketEditFormProps) {
  const router = useRouter();

  const [formData, setFormData] = useState<TicketUpdateInput>({
    title: ticket.title,
    description: ticket.description,
    expectedBehavior: ticket.expectedBehavior ?? "",
    actualBehavior: ticket.actualBehavior ?? "",
    stepsToReproduce: ticket.stepsToReproduce ?? "",
    environment: ticket.environment ?? "",
    errorMessage: ticket.errorMessage ?? "",
    severity: ticket.severity,
    category: ticket.category,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof TicketUpdateInput>(
    field: K,
    value: TicketUpdateInput[K],
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrors({});
    setSubmitError(null);

    const validation = ticketUpdateSchema.safeParse(formData);

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};

      for (const issue of validation.error.issues) {
        const field = issue.path[0];

        if (typeof field === "string") {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/tickets/${ticketId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Unable to update ticket.");
      }

      router.refresh();
      onCancel();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the ticket.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {submitError && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="title"
          value={formData.title}
          onChange={(event) => updateField("title", event.target.value)}
          aria-invalid={!!errors.title}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <Textarea
          id="description"
          rows={5}
          value={formData.description}
          onChange={(event) => updateField("description", event.target.value)}
          aria-invalid={!!errors.description}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Severity</label>
          <Select
            value={formData.severity}
            onValueChange={(value) =>
              updateField("severity", value as TicketUpdateInput["severity"])
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select severity" />
            </SelectTrigger>
            <SelectContent>
              {severityOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Category</label>
          <Select
            value={formData.category}
            onValueChange={(value) =>
              updateField("category", value as TicketUpdateInput["category"])
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {(
        [
          ["expectedBehavior", "Expected behavior"],
          ["actualBehavior", "Actual behavior"],
          ["stepsToReproduce", "Steps to reproduce"],
          ["environment", "Environment"],
          ["errorMessage", "Error message"],
        ] as const
      ).map(([field, label]) => (
        <div key={field} className="space-y-2">
          <label htmlFor={field} className="text-sm font-medium">
            {label}
          </label>
          <Textarea
            id={field}
            rows={3}
            value={formData[field] ?? ""}
            onChange={(event) => updateField(field, event.target.value)}
            aria-invalid={!!errors[field]}
          />
          {errors[field] && (
            <p className="text-sm text-destructive">{errors[field]}</p>
          )}
        </div>
      ))}

      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
