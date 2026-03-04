import React, { createContext, useContext, useReducer, useEffect } from 'react'
import type { Task, TaskState, TaskContextValue } from '../types/task'
import {
  generateId,
  isValidTaskTitle,
  getChildTasks as getChildTasksHelper,
  getRootTasks as getRootTasksHelper,
  deleteTaskWithChildren,
} from '../utils/taskHelpers'
import { save, load } from '../utils/storage'

// Action types for the reducer
type TaskAction =
  | { type: 'ADD_TASK'; payload: { title: string; parentId: string | null } }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'TOGGLE_EXPANDED'; payload: { id: string } }
  | { type: 'LOAD_TASKS'; payload: { tasks: Task[] } }

// Initial state
const initialState: TaskState = {
  tasks: [],
  expandedTasks: new Set<string>(),
}

// Reducer function
const taskReducer = (state: TaskState, action: TaskAction): TaskState => {
  switch (action.type) {
    case 'ADD_TASK': {
      const { title, parentId } = action.payload

      // Validate title
      if (!isValidTaskTitle(title)) {
        return state
      }

      const now = Date.now()
      const newTask: Task = {
        id: generateId(),
        title: title.trim(),
        completed: false,
        parentId: parentId || null,
        createdAt: now,
        updatedAt: now,
      }

      return {
        ...state,
        tasks: [...state.tasks, newTask],
      }
    }

    case 'UPDATE_TASK': {
      const { id, updates } = action.payload

      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === id
            ? { ...task, ...updates, updatedAt: Date.now() }
            : task
        ),
      }
    }

    case 'DELETE_TASK': {
      const { id } = action.payload

      return {
        ...state,
        tasks: deleteTaskWithChildren(state.tasks, id),
      }
    }

    case 'TOGGLE_EXPANDED': {
      const { id } = action.payload
      const newExpandedTasks = new Set(state.expandedTasks)

      if (newExpandedTasks.has(id)) {
        newExpandedTasks.delete(id)
      } else {
        newExpandedTasks.add(id)
      }

      return {
        ...state,
        expandedTasks: newExpandedTasks,
      }
    }

    case 'LOAD_TASKS': {
      const { tasks } = action.payload

      return {
        ...state,
        tasks,
      }
    }

    default:
      return state
  }
}

// Create context
const TaskContext = createContext<TaskContextValue | undefined>(undefined)

// Provider component
export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(taskReducer, initialState)

  // Load tasks from localStorage on mount
  useEffect(() => {
    const loadedTasks = load()
    if (loadedTasks && Array.isArray(loadedTasks)) {
      dispatch({ type: 'LOAD_TASKS', payload: { tasks: loadedTasks } })
    }
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    if (state.tasks.length > 0 || load() !== null) {
      save(state.tasks)
    }
  }, [state.tasks])

  // Context value
  const value: TaskContextValue = {
    state,
    addTask: (title: string, parentId: string | null = null) => {
      dispatch({ type: 'ADD_TASK', payload: { title, parentId } })
    },
    updateTask: (id: string, updates: Partial<Task>) => {
      dispatch({ type: 'UPDATE_TASK', payload: { id, updates } })
    },
    deleteTask: (id: string) => {
      dispatch({ type: 'DELETE_TASK', payload: { id } })
    },
    toggleExpanded: (id: string) => {
      dispatch({ type: 'TOGGLE_EXPANDED', payload: { id } })
    },
    getChildTasks: (parentId: string) => {
      return getChildTasksHelper(state.tasks, parentId)
    },
    getRootTasks: () => {
      return getRootTasksHelper(state.tasks)
    },
  }

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

// Custom hook to use the TaskContext
export const useTaskContext = (): TaskContextValue => {
  const context = useContext(TaskContext)
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider')
  }
  return context
}

