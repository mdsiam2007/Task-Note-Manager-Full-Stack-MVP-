"use client";

import React, { useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { taskSchema, type TaskFormInput } from "@/lib/validators";
import { Button } from "@/components/ui/Button";
import type { TaskPriority } from "@/types";

interface QuickTaskBarProps {
  onQuickAdd: (values: TaskFormInput) => Promise<void>;
}

const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

export function QuickTaskBar({ onQuickAdd }: QuickTaskBarProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    const parsed = taskSchema.safeParse({
      title,
      description: "",
      status: "Pending",
      priority,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid task title");
      return;
    }

    setIsSubmitting(true);
    try {
      await onQuickAdd(parsed.data);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add task");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card/90 p-3 shadow-sm backdrop-blur-sm transition-colors focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex flex-1 items-center">
          <Sparkles
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-primary"
            aria-hidden="true"
          />
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Quick add a task... (type title and press Enter)"
            aria-label="Quick add task title"
            disabled={isSubmitting}
            className="h-10 w-full rounded-xl bg-muted/50 pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:bg-background focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div
            className="inline-flex items-center rounded-xl border border-border bg-muted/40 p-1"
            role="group"
            aria-label="Quick task priority"
          >
            {PRIORITIES.map((item) => {
              const active = priority === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPriority(item)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? item === "High"
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 shadow-xs"
                        : item === "Medium"
                          ? "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shadow-xs"
                          : "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <Button
            type="submit"
            size="md"
            isLoading={isSubmitting}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Quick Add
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-2 px-1 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}
