import React, { useState, useRef, useEffect } from 'react'
import { useTasks } from '../hooks/useTasks'

export interface TaskInputProps {
  parentId?: string | null
  onAdd?: () => void
}

/**
 * TaskInput component provides an input field and button for adding new tasks
 * Handles validation, submission, and focus management
 */
export const TaskInput: React.FC<TaskInputProps> = ({ parentId = null, onAdd }) => {
  const [title, setTitle] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { addTask } = useTasks()

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleAddTask()
  }

  const handleAddTask = () => {
    // Trim the title to check if it's valid
    const trimmedTitle = title.trim()

    // Reject empty or whitespace-only input
    if (trimmedTitle.length === 0) {
      return
    }

    // Add the task
    addTask(title, parentId)

    // Clear the input field
    setTitle('')

    // Focus the input field for next entry
    inputRef.current?.focus()

    // Call optional callback
    onAdd?.()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTask()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="task-input-form">
      <div className="flex gap-2 sm:gap-3">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a new task..."
          className="flex-1 px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent 
                     transition-all duration-150 placeholder:text-gray-400
                     hover:border-gray-400 bg-white shadow-sm min-h-[44px]"
          aria-label="Task title input"
        />
        <button
          type="submit"
          className="px-4 py-2 sm:px-6 sm:py-3 bg-primary-600 text-white text-sm sm:text-base font-medium rounded-lg 
                     hover:bg-primary-700 active:bg-primary-800
                     focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 
                     transition-all duration-150 shadow-sm hover:shadow-md
                     disabled:opacity-50 disabled:cursor-not-allowed
                     min-h-[44px] min-w-[44px]"
          aria-label="Add task"
        >
          Add
        </button>
      </div>
    </form>
  )
}
