import React from 'react'
import { useTasks } from '../hooks/useTasks'
import { TaskItem } from './TaskItem'
import type { Task } from '../types/task'

export interface TaskHierarchyProps {
  parentTask: Task
  level: number
}

/**
 * TaskHierarchy component displays a parent task and its children hierarchically
 * Supports expand/collapse functionality for showing/hiding child tasks
 */
export const TaskHierarchy: React.FC<TaskHierarchyProps> = ({
  parentTask,
  level,
}) => {
  const { state, getChildTasks, toggleExpanded } = useTasks()
  const childTasks = getChildTasks(parentTask.id)
  const isExpanded = state.expandedTasks.has(parentTask.id)
  const hasChildren = childTasks.length > 0

  const handleToggleExpand = () => {
    if (hasChildren) {
      toggleExpanded(parentTask.id)
    }
  }

  return (
    <div className="task-hierarchy transition-all duration-150" data-testid={`task-hierarchy-${parentTask.id}`}>
      {/* Parent task with expand/collapse button */}
      <div className="flex items-center">
        {/* Expand/collapse button - only shown if task has children */}
        {hasChildren && (
          <button
            onClick={handleToggleExpand}
            className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center 
                       text-gray-500 hover:text-gray-700 hover:bg-gray-100 
                       rounded transition-all duration-150 
                       focus:outline-none focus:ring-2 focus:ring-primary-500
                       active:bg-gray-200 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex-shrink-0"
            aria-label={isExpanded ? 'Collapse task' : 'Expand task'}
            aria-expanded={isExpanded}
          >
            <svg
              className={`w-4 h-4 transition-transform duration-300 ease-out ${isExpanded ? 'rotate-90' : 'rotate-0'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        )}

        {/* Spacer for tasks without children to maintain alignment */}
        {!hasChildren && <div className="w-6 sm:w-7 flex-shrink-0" />}

        {/* Parent task item */}
        <div className="flex-1 min-w-0">
          <TaskItem task={parentTask} level={level} />
        </div>
      </div>

      {/* Child tasks - shown when expanded with smooth animation */}
      {isExpanded && hasChildren && (
        <div 
          className="children-container animate-hierarchy-expand overflow-hidden" 
          data-testid={`children-${parentTask.id}`}
        >
          {childTasks.map((childTask) => (
            <TaskHierarchy
              key={childTask.id}
              parentTask={childTask}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
