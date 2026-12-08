"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  AlertCircle,
  ClipboardList,
  Loader2,
  Plus,
  RefreshCw,
  SearchX,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { tasksApi } from "@/lib/api";
import { animateEntrance } from "@/lib/motion";
import type { TaskFormInput } from "@/lib/validators";
import type { Task, TaskFilters } from "@/types";
import { Navbar } from "@/components/layout/Navbar";
import { TaskSummaryCharts } from "@/components/dashboard/TaskSummaryCharts";
import { QuickTaskBar } from "@/components/dashboard/QuickTaskBar";
import { TaskFilterBar } from "@/components/dashboard/TaskFilterBar";
import { TaskCard } from "@/components/dashboard/TaskCard";
import { TaskFormModal } from "@/components/dashboard/TaskFormModal";
import { TaskSkeletonGrid } from "@/components/dashboard/TaskSkeletonGrid";
import { Button } from "@/components/ui/Button";

export default function DashboardPage() {
  const router = useRouter();
  const { user, token, isLoading: authLoading } = useAuth();
  const dashboardRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyTaskIds, setBusyTaskIds] = useState<Record<string, boolean>>({});

  const [filters, setFilters] = useState<TaskFilters>({
    search: "",
    status: "All",
    priority: "All",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);

  const loadTasks = useCallback(async () => {
    if (!token) return;
    setIsFetching(true);
    setFetchError(null);
    try {
      const list = await tasksApi.list(token);
      setTasks(list);
    } catch (error) {
      setFetchError(
        error instanceof Error
          ? error.message
          : "Failed to load tasks. Please try again.",
      );
    } finally {
      setIsFetching(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    tasksApi
      .list(token)
      .then((list) => {
        if (active) {
          setTasks(list);
          setFetchError(null);
        }
      })
      .catch((error) => {
        if (active) {
          setFetchError(
            error instanceof Error
              ? error.message
              : "Failed to load tasks. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (isFetching || hasAnimatedRef.current || !dashboardRef.current) return;
    hasAnimatedRef.current = true;
    const ctx = gsap.context(() => {
      animateEntrance(".chart-card", { y: 14, duration: 0.4, stagger: 0.07 });
      animateEntrance(".task-card", { y: 16, duration: 0.4, stagger: 0.05 });
    }, dashboardRef);
    return () => ctx.revert();
  }, [isFetching]);

  const filteredTasks = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filters.status !== "All" && task.status !== filters.status) {
        return false;
      }
      if (filters.priority !== "All" && task.priority !== filters.priority) {
        return false;
      }
      if (query) {
        const titleMatch = task.title.toLowerCase().includes(query);
        const descMatch = (task.description ?? "").toLowerCase().includes(query);
        if (!titleMatch && !descMatch) return false;
      }
      return true;
    });
  }, [tasks, filters]);

  async function handleQuickAddTask(values: TaskFormInput) {
    if (!token) return;
    setActionError(null);
    const created = await tasksApi.create(token, values);
    setTasks((prev) => [created, ...prev]);
  }

  async function handleSaveTask(values: TaskFormInput) {
    if (!token) return;
    setActionError(null);

    if (editingTask) {
      const updated = await tasksApi.update(token, editingTask.id, values);
      setTasks((prev) =>
        prev.map((item) => (item.id === editingTask.id ? updated : item)),
      );
    } else {
      const created = await tasksApi.create(token, values);
      setTasks((prev) => [created, ...prev]);
    }
  }

  async function handleToggleStatus(task: Task) {
    if (!token) return;
    setActionError(null);
    const nextStatus = task.status === "Completed" ? "Pending" : "Completed";

    setBusyTaskIds((prev) => ({ ...prev, [task.id]: true }));
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, status: nextStatus } : item,
      ),
    );

    try {
      const updated = await tasksApi.update(token, task.id, {
        status: nextStatus,
      });
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? updated : item)),
      );
    } catch (error) {
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? task : item)),
      );
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not update task status.",
      );
    } finally {
      setBusyTaskIds((prev) => ({ ...prev, [task.id]: false }));
    }
  }

  async function handleDeleteTask(task: Task) {
    if (!token) return;
    setActionError(null);
    const snapshot = tasks;

    setBusyTaskIds((prev) => ({ ...prev, [task.id]: true }));
    setTasks((prev) => prev.filter((item) => item.id !== task.id));

    try {
      await tasksApi.remove(token, task.id);
    } catch (error) {
      setTasks(snapshot);
      setActionError(
        error instanceof Error ? error.message : "Could not delete task.",
      );
    } finally {
      setBusyTaskIds((prev) => ({ ...prev, [task.id]: false }));
    }
  }

  function openCreateModal() {
    setEditingTask(null);
    setIsModalOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setIsModalOpen(true);
  }

  if (authLoading || (!user && token !== null)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main
        ref={dashboardRef}
        className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6"
      >
        {/* Sleek Workspace Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-6 shadow-sm">
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
                <span>Workspace</span>
                <span aria-hidden="true">•</span>
                <span>{tasks.length} total tasks</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Welcome back, {user.name.split(" ")[0]}
              </h1>
              <p className="text-sm text-muted-foreground">
                Track progress, capture quick tasks, and keep priorities clear.
              </p>
            </div>
            <Button onClick={openCreateModal} size="lg" className="shrink-0 shadow-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Detailed Task
            </Button>
          </div>
        </section>

        {/* Lightswind-style Summary Charts */}
        <TaskSummaryCharts tasks={tasks} />

        {/* Inline Quick Task Add */}
        <QuickTaskBar onQuickAdd={handleQuickAddTask} />

        {/* Search & Filter Controls */}
        <TaskFilterBar
          filters={filters}
          onChange={setFilters}
          totalCount={tasks.length}
          filteredCount={filteredTasks.length}
        />

        {/* Inline Action Error */}
        {actionError ? (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* Task Grid / Loading / Error / Empty States */}
        {isFetching ? (
          <TaskSkeletonGrid />
        ) : fetchError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-card p-10 text-center"
          >
            <AlertCircle
              className="h-10 w-10 text-destructive"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              Unable to load tasks
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {fetchError}
            </p>
            <Button
              variant="outline"
              size="md"
              onClick={loadTasks}
              className="mt-5"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              No tasks yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create your first task or note to start tracking your progress.
            </p>
            <Button onClick={openCreateModal} className="mt-5">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create your first task
            </Button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              No matching tasks
            </h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Try adjusting your search query, status, or priority filters.
            </p>
            <Button
              variant="outline"
              onClick={() =>
                setFilters({ search: "", status: "All", priority: "All" })
              }
              className="mt-5"
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleStatus={handleToggleStatus}
                onEdit={openEditModal}
                onDelete={handleDeleteTask}
                isBusy={Boolean(busyTaskIds[task.id])}
              />
            ))}
          </div>
        )}
      </main>

      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        editingTask={editingTask}
      />
    </div>
  );
}
