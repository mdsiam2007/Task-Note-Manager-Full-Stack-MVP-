# 0007. Search, Status & Priority Filtering

**Date**: 2026-12-08
**Status**: Approved

## Summary

Defines client-side and query-aware search, status filtering, priority filtering, and resilient empty, loading, and error states for the Task Dashboard (`/`).

## Filter Controls

Located in `src/components/dashboard/TaskFilterBar.tsx`:
- **Search Input**: Filters tasks case-insensitively across `title` and `description` with an instant clear (`X`) button.
- **Status Filter**: Segmented control / pill tabs for `All`, `Pending`, and `Completed`.
- **Priority Filter**: Select or pill group for `All`, `Low`, `Medium`, and `High`.
- **Reset Action**: "Clear filters" button displayed whenever any filter is active.

## State Handling

- **Loading State**: Skeleton cards (`TaskSkeletonGrid`) matching the task card layout during initial fetch.
- **Error State**: Alert banner with descriptive message and a `Retry` button to re-fetch `GET /api/tasks`.
- **Empty State**:
  - **No tasks created yet**: Encouraging empty state with a primary "Create your first task" CTA opening `TaskFormModal`.
  - **No matching filter results**: Distinct empty state explaining no tasks match the active search/status/priority filters, with a "Clear filters" button.
