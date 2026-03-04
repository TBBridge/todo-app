import { useTaskContext } from '../context/TaskContext'
import type { TaskContextValue } from '../types/task'

/**
 * Custom hook that provides access to task operations and state
 * This is a convenience wrapper around useTaskContext
 * @returns TaskContextValue with all task operations and state
 */
export const useTasks = (): TaskContextValue => {
  return useTaskContext()
}
