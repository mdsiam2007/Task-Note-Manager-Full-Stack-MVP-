import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuickTaskBar } from "../src/components/dashboard/QuickTaskBar";
import { TaskFilterBar } from "../src/components/dashboard/TaskFilterBar";
import { TaskCard } from "../src/components/dashboard/TaskCard";
import type { Task } from "../src/types";

const sampleTask: Task = {
  id: "task_1",
  title: "Prepare demo presentation",
  description: "Finalize slides and verify live endpoints",
  status: "Pending",
  priority: "High",
  userId: "user_1",
  createdAt: "2026-12-08T10:00:00.000Z",
  updatedAt: "2026-12-08T10:00:00.000Z",
};

describe("Dashboard Components", () => {
  it("QuickTaskBar validates empty title and submits with selected priority", async () => {
    const user = userEvent.setup();
    const onQuickAdd = vi.fn().mockResolvedValue(undefined);

    render(<QuickTaskBar onQuickAdd={onQuickAdd} />);

    await user.click(screen.getByRole("button", { name: /quick add/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    expect(onQuickAdd).not.toHaveBeenCalled();

    const input = screen.getByLabelText(/quick add task title/i);
    await user.type(input, "Deploy backend to Render");
    await user.click(screen.getByRole("button", { name: "High" }));
    await user.click(screen.getByRole("button", { name: /quick add/i }));

    expect(onQuickAdd).toHaveBeenCalledWith({
      title: "Deploy backend to Render",
      description: "",
      status: "Pending",
      priority: "High",
    });
    expect(input).toHaveValue("");
  });

  it("TaskFilterBar updates search, status, priority, and clears active filters", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <TaskFilterBar
        filters={{ search: "deploy", status: "Pending", priority: "All" }}
        onChange={onChange}
        totalCount={5}
        filteredCount={2}
      />,
    );

    expect(screen.getByText("2 / 5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith({
      search: "deploy",
      status: "Completed",
      priority: "All",
    });

    await user.click(screen.getByRole("button", { name: /^clear$/i }));
    expect(onChange).toHaveBeenCalledWith({
      search: "",
      status: "All",
      priority: "All",
    });
  });

  it("TaskCard exposes accessible action buttons and triggers callbacks", async () => {
    const user = userEvent.setup();
    const onToggleStatus = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <TaskCard
        task={sampleTask}
        onToggleStatus={onToggleStatus}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByText("Prepare demo presentation")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /mark "prepare demo presentation" as completed/i }),
    );
    expect(onToggleStatus).toHaveBeenCalledWith(sampleTask);

    await user.click(
      screen.getByRole("button", { name: /edit "prepare demo presentation"/i }),
    );
    expect(onEdit).toHaveBeenCalledWith(sampleTask);

    await user.click(
      screen.getByRole("button", { name: /delete "prepare demo presentation"/i }),
    );
    expect(onDelete).toHaveBeenCalledWith(sampleTask);
  });
});
