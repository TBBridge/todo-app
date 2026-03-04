/**
 * Core task entity representing a single todo item
 */
export interface Task {
  /** UUID v4 format unique identifier */
  id: string;
  /** Task description text */
  title: string;
  /** Completion status */
  completed: boolean;
  /** Parent task ID (null for root-level tasks) */
  parentId: string | null;
  /** Creation timestamp */
  createdAt: number;
  /** Last update timestamp */
  updatedAt: number;
}

/**
 * Application state containing all tasks and UI state
 */
export interface TaskState {
  /** Array of all tasks */
  tasks: Task[];
  /** Set of task IDs that are currently expanded */
  expandedTasks: Set<string>;
}

/**
 * Context value providing task operations and state access
 */
export interface TaskContextValue {
  /** Current application state */
  state: TaskState;
  /** Add a new task with optional parent */
  addTask: (title: string, parentId?: string | null) => void;
  /** Update an existing task with partial updates */
  updateTask: (id: string, updates: Partial<Task>) => void;
  /** Delete a task and all its descendants */
  deleteTask: (id: string) => void;
  /** Toggle the expanded state of a task */
  toggleExpanded: (id: string) => void;
  /** Get all child tasks of a parent */
  getChildTasks: (parentId: string) => Task[];
  /** Get all root-level tasks (tasks with no parent) */
  getRootTasks: () => Task[];
}

/**
 * Storage adapter interface for persisting tasks
 */
export interface StorageAdapter {
  /** Save tasks to storage */
  save: (tasks: Task[]) => void;
  /** Load tasks from storage */
  load: () => Task[] | null;
  /** Clear all tasks from storage */
  clear: () => void;
}
