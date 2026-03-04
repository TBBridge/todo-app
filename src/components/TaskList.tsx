import React from 'react'
import { useTasks } from '../hooks/useTasks'
import { TaskHierarchy } from './TaskHierarchy'

/**
 * TaskList component displays all root-level tasks
 * Integrates with TaskHierarchy for hierarchical display
 */
export const TaskList: React.FC = () => {
  const { getRootTasks } = useTasks()
  const rootTasks = getRootTasks()

  // Empty state when no tasks exist
  if (rootTasks.length === 0) {
    return (
      <div
        className="empty-state text-center py-12 sm:py-16 px-4 animate-fade-in"
        data-testid="empty-state"
      >
        <div className="text-gray-400">
          <svg
            className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-gray-300 transition-all"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <p className="font-medium text-base sm:text-lg text-gray-500">No tasks yet</p>
          <p className="text-xs sm:text-sm text-gray-400 mt-2">
            Add your first task to get started
          </p>
        </div>
      </div>
    )
  }

  // Render root tasks with TaskHierarchy
  return (
    <div className="task-list divide-y divide-gray-100" data-testid="task-list">
      {rootTasks.map((task) => (
        <TaskHierarchy key={task.id} parentTask={task} level={0} />
      ))}
    </div>
  )
}
