"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { tasksApi } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import {
  extractFieldErrors,
  taskSchema,
  type TaskFormInput,
} from "@/lib/validators";
import type { Task, TaskPriority, TaskStatus } from "@/types";

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormInput) => Promise<void>;
  editingTask?: Task | null;
}

export function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  editingTask,
}: TaskFormModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTask ? "Edit Task" : "Create New Task"}
      description={
        editingTask
          ? "Update your task details, status, or priority."
          : "Add a new task or note to your personal workspace."
      }
    >
      <TaskFormBody
        key={editingTask?.id ?? "new-task"}
        onClose={onClose}
        onSubmit={onSubmit}
        editingTask={editingTask}
      />
    </Modal>
  );
}

function TaskFormBody({
  onClose,
  onSubmit,
  editingTask,
}: Omit<TaskFormModalProps, "isOpen">) {
  const { token } = useAuth();
  const [title, setTitle] = useState(editingTask?.title ?? "");
  const [description, setDescription] = useState(editingTask?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(editingTask?.status ?? "Pending");
  const [priority, setPriority] = useState<TaskPriority>(
    editingTask?.priority ?? "Medium",
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof TaskFormInput, string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  async function handleAiSuggest() {
    if (!token) return;
    if (title.trim().length < 2) {
      setFieldErrors((prev) => ({
        ...prev,
        title: "Enter at least 2 characters first for AI Suggest",
      }));
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsAiLoading(true);
    try {
      const suggestion = await tasksApi.aiSuggest(token, title.trim());
      setDescription(suggestion.description);
      setPriority(suggestion.priority);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not get AI suggestion right now.",
      );
    } finally {
      setIsAiLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    const parsed = taskSchema.safeParse({
      title,
      description,
      status,
      priority,
    });

    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(parsed.data);
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not save task. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {submitError}
          </div>
        ) : null}

        <Input
          label="Title"
          name="title"
          placeholder="e.g., Finalize Q4 architecture doc"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={fieldErrors.title}
          required
          autoFocus
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Description (optional)
            </span>
            <button
              type="button"
              onClick={handleAiSuggest}
              disabled={isAiLoading || isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isAiLoading ? "Thinking..." : "AI Suggest"}
            </button>
          </div>
          <Textarea
            name="description"
            placeholder="Add context, links, or acceptance criteria..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={fieldErrors.description}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
            error={fieldErrors.status}
          >
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </Select>

          <Select
            label="Priority"
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            error={fieldErrors.priority}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </Select>
        </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {editingTask ? "Save Changes" : "Create Task"}
        </Button>
      </div>
    </form>
  );
}
