import type { Task, StorageAdapter } from '../types/task'

const STORAGE_KEY = 'hierarchical-todo-tasks'

/**
 * Save tasks to localStorage
 * @param tasks - Array of tasks to save
 */
export const save = (tasks: Task[]): void => {
  try {
    const serialized = JSON.stringify(tasks)
    localStorage.setItem(STORAGE_KEY, serialized)
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error)
    // Optionally notify user about storage failure
  }
}

/**
 * Load tasks from localStorage
 * @returns Array of tasks or null if no data exists or parsing fails
 */
export const load = (): Task[] | null => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY)
    if (serialized === null) {
      return null
    }
    const parsed = JSON.parse(serialized)
    // Validate that parsed data is an array
    if (!Array.isArray(parsed)) {
      console.error('Invalid data format in localStorage')
      return null
    }
    return parsed as Task[]
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error)
    // Clear corrupted data
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

/**
 * Clear all tasks from localStorage
 */
export const clear = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear tasks from localStorage:', error)
  }
}

/**
 * Storage adapter implementation
 */
export const storageAdapter: StorageAdapter = {
  save,
  load,
  clear,
}
