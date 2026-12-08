import React from "react";

export function TaskSkeletonGrid() {
  return (
    <div
      aria-label="Loading tasks"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex h-44 animate-pulse flex-col justify-between rounded-2xl border border-border bg-card p-5"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full bg-muted" />
              <div className="h-4 w-3/4 rounded-md bg-muted" />
            </div>
            <div className="ml-8 space-y-2">
              <div className="h-3 w-full rounded bg-muted" />
              <div className="h-3 w-2/3 rounded bg-muted" />
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 pt-3">
            <div className="flex gap-2">
              <div className="h-5 w-16 rounded-full bg-muted" />
              <div className="h-5 w-14 rounded-full bg-muted" />
            </div>
            <div className="h-5 w-12 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
