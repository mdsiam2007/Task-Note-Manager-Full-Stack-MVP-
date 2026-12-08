export type TaskStatus = "Pending" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Task {
  id: string;
  _id?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface TaskFilters {
  search: string;
  status: "All" | TaskStatus;
  priority: "All" | TaskPriority;
}

export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}
