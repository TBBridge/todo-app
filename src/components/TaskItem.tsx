import React, { useState, useRef, useEffect } from 'react'
import { useTasks } from '../hooks/useTasks'
import type { Task } from '../types/task'

export interface TaskItemProps {
  task: Task
  level: number
}

/**
 * TaskItem component displays a single task with edit, delete, and completion functionality
 * Supports hierarchical indentation based on level
 */
export const TaskItem: React.FC<TaskItemProps> = ({ task, level }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)
  const { updateTask, deleteTask, getChildTasks } = useTasks()

  // Focus input when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  // Calculate indentation based on hierarchy level
  const indentStyle = {
    paddingLeft: `${level * 24}px`,
  }

  const handleToggleComplete = () => {
    updateTask(task.id, { completed: !task.completed })
  }

  const handleDoubleClick = () => {
    setIsEditing(true)
    setEditTitle(task.title)
  }

  const handleSaveEdit = () => {
    const trimmedTitle = editTitle.trim()
    if (trimmedTitle.length > 0) {
      updateTask(task.id, { title: trimmedTitle })
    }
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditTitle(task.title)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveEdit()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleCancelEdit()
    }
  }

  const handleBlur = () => {
    handleSaveEdit()
  }

  const handleDelete = () => {
    deleteTask(task.id)
  }

  const childTasks = getChildTasks(task.id)
  const hasChildren = childTasks.length > 0

  return (
    <div
      className="task-item animate-task-enter"
      style={indentStyle}
      data-testid={`task-item-${task.id}`}
      data-level={level}
    >
      <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 hover:bg-gray-50 rounded-lg transition-all duration-150 group">
        {/* Completion checkbox */}
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggleComplete}
          className="w-5 h-5 sm:w-5 sm:h-5 text-primary-600 border-gray-300 rounded 
                     focus:ring-2 focus:ring-primary-500 cursor-pointer
                     transition-all duration-150 hover:border-primary-400
                     min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex-shrink-0"
          aria-label={`Mark task "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />

        {/* Task title - editable on double click */}
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className="flex-1 px-2 py-1 text-sm sm:text-base border-2 border-primary-500 rounded 
                       focus:outline-none focus:ring-2 focus:ring-primary-500 
                       bg-white shadow-sm transition-all duration-150"
            aria-label="Edit task title"
          />
        ) : (
          <span
            onDoubleClick={handleDoubleClick}
            className={`flex-1 cursor-pointer select-none text-sm sm:text-base transition-all duration-150 ${
              task.completed
                ? 'line-through text-gray-400'
                : 'text-gray-800 hover:text-gray-900'
            }`}
            style={{ 
              fontSize: 'var(--font-size-task-title)',
              fontWeight: task.completed ? 'var(--font-weight-metadata)' : 'var(--font-weight-task-title)'
            }}
            aria-label={`Task: ${task.title}`}
          >
            {task.title}
          </span>
        )}

        {/* Child task count badge */}
        {hasChildren && (
          <span
            className="px-2 py-1 text-xs font-medium text-primary-600 bg-primary-50 rounded-full
                       transition-all duration-150 hover:bg-primary-100 flex-shrink-0"
            style={{ fontSize: 'var(--font-size-metadata)' }}
            aria-label={`${childTasks.length} child tasks`}
          >
            {childTasks.length}
          </span>
        )}

        {/* Delete button */}
        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 px-2 sm:px-3 py-1 text-xs sm:text-sm 
                     text-danger-600 hover:bg-danger-50 hover:text-danger-700 rounded 
                     transition-all duration-150 focus:opacity-100 focus:outline-none 
                     focus:ring-2 focus:ring-danger-500 active:bg-danger-100
                     min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex-shrink-0"
          aria-label={`Delete task "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </div>
  )
}
