"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { CheckCircle2, Clock, Flame, Layers, TrendingUp } from "lucide-react";
import type { Task } from "@/types";

interface TaskSummaryChartsProps {
  tasks: Task[];
}

export function TaskSummaryCharts({ tasks }: TaskSummaryChartsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const percentTextRef = useRef<HTMLSpanElement>(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    let completed = 0;
    let pending = 0;
    let low = 0;
    let medium = 0;
    let high = 0;

    for (const task of tasks) {
      if (task.status === "Completed") completed += 1;
      else pending += 1;

      if (task.priority === "Low") low += 1;
      else if (task.priority === "Medium") medium += 1;
      else if (task.priority === "High") high += 1;
    }

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const pendingRate = total > 0 ? 100 - completionRate : 0;
    return {
      total,
      completed,
      pending,
      low,
      medium,
      high,
      completionRate,
      pendingRate,
    };
  }, [tasks]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const targetOffset =
    circumference - (stats.completionRate / 100) * circumference;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(targetOffset);
      }
      if (percentTextRef.current) {
        percentTextRef.current.textContent = String(stats.completionRate);
      }
      return;
    }

    const ctx = gsap.context(() => {
      if (ringRef.current) {
        gsap.fromTo(
          ringRef.current,
          { strokeDashoffset: circumference },
          {
            strokeDashoffset: targetOffset,
            duration: 0.9,
            ease: "power3.out",
          },
        );
      }

      if (percentTextRef.current) {
        const counter = { value: 0 };
        gsap.to(counter, {
          value: stats.completionRate,
          duration: 0.8,
          ease: "power2.out",
          onUpdate: () => {
            if (percentTextRef.current) {
              percentTextRef.current.textContent = String(
                Math.round(counter.value),
              );
            }
          },
        });
      }

      gsap.fromTo(
        ".analytics-bar-fill",
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [circumference, targetOffset, stats.completionRate]);

  const momentumLabel =
    stats.total === 0
      ? "No tasks yet"
      : stats.completionRate === 100
        ? "All caught up"
        : stats.completionRate >= 50
          ? "Great momentum"
          : "In progress";

  const priorityRows = [
    {
      label: "High",
      count: stats.high,
      dotColor: "bg-rose-500",
      barGradient: "from-rose-500 to-orange-400",
      pillBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
    {
      label: "Medium",
      count: stats.medium,
      dotColor: "bg-indigo-500",
      barGradient: "from-indigo-500 to-violet-500",
      pillBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Low",
      count: stats.low,
      dotColor: "bg-slate-400 dark:bg-slate-500",
      barGradient: "from-slate-400 to-slate-500",
      pillBg: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Task summary analytics"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Card 1: Asymmetric Editorial Card with Animated Ring & Counter */}
      <div className="chart-card group relative overflow-hidden rounded-3xl rounded-tl-xl border border-border bg-gradient-to-br from-card via-card to-primary/10 p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-opacity duration-300 group-hover:opacity-90"
        />

        <div className="relative flex h-full flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Completion Rate
            </p>
            <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              <TrendingUp className="h-3 w-3" aria-hidden="true" />
              {momentumLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-4xl font-bold tracking-tight tabular-nums text-foreground">
                <span ref={percentTextRef}>{stats.completionRate}</span>
                <span className="text-xl font-semibold text-muted-foreground">
                  %
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {stats.completed}
                </span>{" "}
                of {stats.total} tasks completed
              </p>
            </div>

            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-muted/40 ring-1 ring-border/60 transition-transform duration-300 group-hover:scale-105">
              <svg
                className="h-24 w-24 -rotate-90 drop-shadow-xs"
                viewBox="0 0 96 96"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="completionRingGradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  className="stroke-muted/80"
                />
                <circle
                  ref={ringRef}
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  strokeWidth="8"
                  strokeLinecap="round"
                  stroke="url(#completionRingGradient)"
                  strokeDasharray={circumference}
                  strokeDashoffset={targetOffset}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-sm font-bold tabular-nums text-foreground">
                  {stats.completed}/{stats.total}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Soft Squircle Bento Card with Animated Dual-Segment Bar */}
      <div className="chart-card group relative overflow-hidden rounded-[1.75rem] border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Status Overview
            </p>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/80 text-muted-foreground transition-transform duration-300 group-hover:rotate-12">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3.5 transition-transform duration-200 hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Pending
                </span>
                <span className="h-2 w-2 rounded-full bg-amber-500" />
              </div>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
                {stats.pending}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 transition-transform duration-200 hover:scale-[1.02]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Done
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <p className="mt-1.5 text-2xl font-bold tabular-nums text-foreground">
                {stats.completed}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted p-0.5">
              <div
                className="analytics-bar-fill h-full rounded-l-full bg-emerald-500"
                style={{ width: `${stats.completionRate}%` }}
              />
              <div
                className="analytics-bar-fill h-full rounded-r-full bg-amber-400/80"
                style={{ width: `${stats.pendingRate}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{stats.completionRate}% completed</span>
              <span>{stats.pendingRate}% remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Asymmetric Top-Right Cut Card with Staggered Priority Bars */}
      <div className="chart-card group relative overflow-hidden rounded-3xl rounded-tr-xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
        <div className="flex h-full flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Priority Breakdown
            </p>
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/80 text-muted-foreground transition-transform duration-300 group-hover:scale-110">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </div>

          <div className="space-y-3">
            {priorityRows.map((row) => {
              const pct =
                stats.total > 0
                  ? Math.round((row.count / stats.total) * 100)
                  : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <span
                        className={`h-2 w-2 rounded-full ${row.dotColor}`}
                        aria-hidden="true"
                      />
                      {row.label}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${row.pillBg}`}
                    >
                      {row.count} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`analytics-bar-fill h-full rounded-full bg-gradient-to-r ${row.barGradient}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
