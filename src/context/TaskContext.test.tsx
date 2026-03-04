import { describe, it, expect, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { renderHook, act } from '@testing-library/react'
import { TaskProvider, useTaskContext } from './TaskContext'
import type { Task } from '../types/task'
import React from 'react'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('TaskContext', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Property-Based Tests', () => {
    /**
     * Feature: hierarchical-todo-app, Property 1: タスク追加でリストが成長する
     * Validates: Requirements 1.1
     * 
     * For any task list and valid (non-empty) task description, adding it to the task list
     * should result in the length of the task list growing by one
     */
    it('Property 1: Adding a task grows the task list', () => {
      // Generator for valid task titles (non-empty, non-whitespace)
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      fc.assert(
        fc.property(validTitleArbitrary, (title) => {
          // Clear localStorage for each iteration
          localStorage.clear()
          
          const { result } = renderHook(() => useTaskContext(), { wrapper })

          // Get initial task count
          const initialCount = result.current.state.tasks.length

          // Add a task
          act(() => {
            result.current.addTask(title)
          })

          // Verify the list grew by one
          expect(result.current.state.tasks.length).toBe(initialCount + 1)

          // Verify the task was added with the correct title
          const addedTask = result.current.state.tasks[result.current.state.tasks.length - 1]
          expect(addedTask.title).toBe(title.trim())
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 4: 階層関係の確立
     * Validates: Requirements 2.1
     * 
     * For any existing task, when adding a child task with that task as parent,
     * the child task's parentId should match the parent task's id
     */
    it('Property 4: Hierarchy relationship establishment', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      fc.assert(
        fc.property(
          validTitleArbitrary,
          validTitleArbitrary,
          (parentTitle, childTitle) => {
            // Clear localStorage for each iteration
            localStorage.clear()
            
            const { result } = renderHook(() => useTaskContext(), { wrapper })

            // Add a parent task
            act(() => {
              result.current.addTask(parentTitle)
            })

            const parentTask = result.current.state.tasks[0]

            // Add a child task
            act(() => {
              result.current.addTask(childTitle, parentTask.id)
            })

            // Find the child task - should be the second task added
            const childTask = result.current.state.tasks.find(
              (task) => task.parentId === parentTask.id
            )

            // Verify the child task exists and has the correct parentId
            expect(childTask).toBeDefined()
            expect(childTask!.parentId).toBe(parentTask.id)
            expect(childTask!.title).toBe(childTitle.trim())
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 7: 完了状態のトグル
     * Validates: Requirements 3.1, 3.3
     * 
     * For any task, toggling the completion state should invert the completed field value
     */
    it('Property 7: Completion state toggle', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      // Generator for initial completion state
      const completedArbitrary = fc.boolean()

      fc.assert(
        fc.property(
          validTitleArbitrary,
          completedArbitrary,
          (title, initialCompleted) => {
            // Clear localStorage for each iteration
            localStorage.clear()
            
            const { result } = renderHook(() => useTaskContext(), { wrapper })

            // Add a task
            act(() => {
              result.current.addTask(title)
            })

            const task = result.current.state.tasks[0]

            // Set initial completion state
            act(() => {
              result.current.updateTask(task.id, { completed: initialCompleted })
            })

            // Get the current state
            const beforeToggle = result.current.state.tasks.find((t) => t.id === task.id)!
              .completed

            // Toggle the completion state
            act(() => {
              result.current.updateTask(task.id, { completed: !beforeToggle })
            })

            // Verify the state was inverted
            const afterToggle = result.current.state.tasks.find((t) => t.id === task.id)!
              .completed

            expect(afterToggle).toBe(!beforeToggle)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 9: タスク削除でリストが縮小する
     * Validates: Requirements 4.1
     * 
     * For any task list and a task to delete, deleting the task should reduce the list length
     * and the deleted task should not exist in the list
     */
    it('Property 9: Task deletion shrinks the list', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      fc.assert(
        fc.property(validTitleArbitrary, (title) => {
          // Clear localStorage for each iteration
          localStorage.clear()
          
          const { result } = renderHook(() => useTaskContext(), { wrapper })

          // Add a task
          act(() => {
            result.current.addTask(title)
          })

          const task = result.current.state.tasks[0]
          const initialCount = result.current.state.tasks.length

          // Delete the task
          act(() => {
            result.current.deleteTask(task.id)
          })

          // Verify the list shrunk
          expect(result.current.state.tasks.length).toBeLessThan(initialCount)

          // Verify the task no longer exists
          const deletedTask = result.current.state.tasks.find((t) => t.id === task.id)
          expect(deletedTask).toBeUndefined()
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 12: タスク編集の保存
     * Validates: Requirements 5.2
     * 
     * For any task and new title, editing the task and saving should update the task's title
     * to the new value
     */
    it('Property 12: Task edit saves changes', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      fc.assert(
        fc.property(
          validTitleArbitrary,
          validTitleArbitrary,
          (originalTitle, newTitle) => {
            // Clear localStorage for each iteration
            localStorage.clear()
            
            const { result } = renderHook(() => useTaskContext(), { wrapper })

            // Add a task
            act(() => {
              result.current.addTask(originalTitle)
            })

            const task = result.current.state.tasks[0]

            // Update the task title
            act(() => {
              result.current.updateTask(task.id, { title: newTitle })
            })

            // Verify the title was updated
            const updatedTask = result.current.state.tasks.find((t) => t.id === task.id)
            expect(updatedTask).toBeDefined()
            expect(updatedTask!.title).toBe(newTitle)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Unit Tests', () => {
    it('should initialize with empty task list', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })
      expect(result.current.state.tasks).toEqual([])
    })

    it('should reject whitespace-only task titles', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      act(() => {
        result.current.addTask('   ')
      })

      expect(result.current.state.tasks.length).toBe(0)
    })

    it('should get child tasks correctly', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      // Add parent task
      act(() => {
        result.current.addTask('Parent')
      })

      const parentId = result.current.state.tasks[0].id

      // Add child tasks
      act(() => {
        result.current.addTask('Child 1', parentId)
        result.current.addTask('Child 2', parentId)
      })

      const children = result.current.getChildTasks(parentId)
      expect(children.length).toBe(2)
    })

    it('should get root tasks correctly', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      // Add root tasks
      act(() => {
        result.current.addTask('Root 1')
        result.current.addTask('Root 2')
      })

      const parentId = result.current.state.tasks[0].id

      // Add child task
      act(() => {
        result.current.addTask('Child', parentId)
      })

      const rootTasks = result.current.getRootTasks()
      expect(rootTasks.length).toBe(2)
    })

    it('should toggle expanded state', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      // Add a task
      act(() => {
        result.current.addTask('Task')
      })

      const taskId = result.current.state.tasks[0].id

      // Toggle expanded
      act(() => {
        result.current.toggleExpanded(taskId)
      })

      expect(result.current.state.expandedTasks.has(taskId)).toBe(true)

      // Toggle again
      act(() => {
        result.current.toggleExpanded(taskId)
      })

      expect(result.current.state.expandedTasks.has(taskId)).toBe(false)
    })

    it('should persist tasks to localStorage', () => {
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      // Add a task
      act(() => {
        result.current.addTask('Test Task')
      })

      // Check localStorage
      const stored = localStorage.getItem('hierarchical-todo-tasks')
      expect(stored).not.toBeNull()

      const parsed = JSON.parse(stored!)
      expect(parsed.length).toBe(1)
      expect(parsed[0].title).toBe('Test Task')
    })

    it('should load tasks from localStorage on mount', () => {
      // Pre-populate localStorage
      const tasks: Task[] = [
        {
          id: 'test-id',
          title: 'Existing Task',
          completed: false,
          parentId: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]
      localStorage.setItem('hierarchical-todo-tasks', JSON.stringify(tasks))

      // Render hook
      const { result } = renderHook(() => useTaskContext(), { wrapper })

      // Verify tasks were loaded
      expect(result.current.state.tasks.length).toBe(1)
      expect(result.current.state.tasks[0].title).toBe('Existing Task')
    })
  })
})

