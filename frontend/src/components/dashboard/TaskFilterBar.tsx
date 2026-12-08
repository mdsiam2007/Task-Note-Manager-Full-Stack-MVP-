"use client";

import React from "react";
import { Search, X } from "lucide-react";
import type { TaskFilters, TaskPriority, TaskStatus } from "@/types";
import { Button } from "@/components/ui/Button";

interface TaskFilterBarProps {
  filters: TaskFilters;
  onChange: (next: TaskFilters) => void;
  totalCount: number;
  filteredCount: number;
}

const STATUS_OPTIONS: Array<"All" | TaskStatus> = [
  "All",
  "Pending",
  "Completed",
];

const PRIORITY_OPTIONS: Array<"All" | TaskPriority> = [
  "All",
  "Low",
  "Medium",
  "High",
];

export function TaskFilterBar({
  filters,
  onChange,
  totalCount,
  filteredCount,
}: TaskFilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.status !== "All" ||
    filters.priority !== "All";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      {/* Search input */}
      <div className="relative flex-1 lg:max-w-sm">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search tasks by title or description..."
          aria-label="Search tasks"
          className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {filters.search ? (
          <button
            type="button"
            onClick={() => onChange({ ...filters, search: "" })}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {/* Status + Priority controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          aria-label="Filter by status"
          className="inline-flex rounded-lg border border-border bg-muted/50 p-1"
        >
          {STATUS_OPTIONS.map((status) => {
            const active = filters.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onChange({ ...filters, status })}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) =>
            onChange({
              ...filters,
              priority: e.target.value as TaskFilters["priority"],
            })
          }
          className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {PRIORITY_OPTIONS.map((priority) => (
            <option key={priority} value={priority}>
              {priority === "All" ? "All Priorities" : `${priority} Priority`}
            </option>
          ))}
        </select>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onChange({ search: "", status: "All", priority: "All" })
            }
          >
            Clear
          </Button>
        ) : null}

        <span className="ml-auto text-xs text-muted-foreground lg:ml-0">
          {filteredCount} / {totalCount}
        </span>
      </div>
    </div>
  );
}
