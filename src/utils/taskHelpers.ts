import type { Task } from '../types/task'

/**
 * Generate a UUID v4 format identifier
 * @returns A UUID v4 string
 */
export const generateId = (): string => {
  return crypto.randomUUID()
}

/**
 * Validate if a task title is valid (not empty or whitespace-only)
 * @param title - The task title to validate
 * @returns true if valid, false otherwise
 */
export const isValidTaskTitle = (title: string): boolean => {
  return title.trim().length > 0
}

/**
 * Get all child tasks of a given parent task
 * @param tasks - Array of all tasks
 * @param parentId - The parent task ID
 * @returns Array of child tasks
 */
export const getChildTasks = (tasks: Task[], parentId: string): Task[] => {
  return tasks.filter((task) => task.parentId === parentId)
}

/**
 * Get all root-level tasks (tasks with no parent)
 * @param tasks - Array of all tasks
 * @returns Array of root tasks
 */
export const getRootTasks = (tasks: Task[]): Task[] => {
  return tasks.filter((task) => task.parentId === null)
}

/**
 * Delete a task and all its descendants (cascade delete)
 * @param tasks - Array of all tasks
 * @param taskId - The ID of the task to delete
 * @returns Array of tasks with the specified task and its descendants removed
 */
export const deleteTaskWithChildren = (
  tasks: Task[],
  taskId: string
): Task[] => {
  // Find all descendant IDs recursively
  const getDescendantIds = (id: string): string[] => {
    const children = tasks.filter((task) => task.parentId === id)
    const childIds = children.map((child) => child.id)
    const grandchildIds = childIds.flatMap((childId) =>
      getDescendantIds(childId)
    )
    return [...childIds, ...grandchildIds]
  }

  // Get all IDs to delete (the task itself and all descendants)
  const idsToDelete = new Set([taskId, ...getDescendantIds(taskId)])

  // Filter out all tasks that should be deleted
  return tasks.filter((task) => !idsToDelete.has(task.id))
}
