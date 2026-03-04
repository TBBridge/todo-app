import { describe, it, expect, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { renderHook, act } from '@testing-library/react'
import { TaskProvider } from '../context/TaskContext'
import { useTasks } from './useTasks'
import React from 'react'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('useTasks Hook', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Property-Based Tests', () => {
    /**
     * Feature: hierarchical-todo-app, Property 8: 完了状態の永続化
     * Validates: Requirements 3.5
     * 
     * For any task, changing its completion state and loading from localStorage
     * should preserve the changed state
     */
    it('Property 8: Completion state persistence', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      // Generator for completion state
      const completedArbitrary = fc.boolean()

      fc.assert(
        fc.property(
          validTitleArbitrary,
          completedArbitrary,
          (title, completed) => {
            // Clear localStorage for each iteration
            localStorage.clear()

            // First render: add task and set completion state
            const { result: result1 } = renderHook(() => useTasks(), { wrapper })

            let taskId: string

            act(() => {
              result1.current.addTask(title)
            })

            taskId = result1.current.state.tasks[0].id

            act(() => {
              result1.current.updateTask(taskId, { completed })
            })

            // Verify the state was set
            const taskBeforeReload = result1.current.state.tasks.find(
              (t) => t.id === taskId
            )
            expect(taskBeforeReload?.completed).toBe(completed)

            // Second render: simulate app reload by creating new hook instance
            const { result: result2 } = renderHook(() => useTasks(), { wrapper })

            // Wait for localStorage to load (happens in useEffect)
            // The task should be loaded with the completion state preserved
            const taskAfterReload = result2.current.state.tasks.find(
              (t) => t.id === taskId
            )

            expect(taskAfterReload).toBeDefined()
            expect(taskAfterReload?.completed).toBe(completed)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 11: 削除の永続化
     * Validates: Requirements 4.3
     * 
     * For any task, deleting it and loading from localStorage should result in
     * the deleted task not existing
     */
    it('Property 11: Deletion persistence', () => {
      // Generator for valid task titles
      const validTitleArbitrary = fc
        .string({ minLength: 1, maxLength: 200 })
        .filter((s) => s.trim().length > 0)

      fc.assert(
        fc.property(
          fc.array(validTitleArbitrary, { minLength: 2, maxLength: 10 }),
          fc.integer({ min: 0, max: 9 }),
          (titles, deleteIndex) => {
            // Ensure deleteIndex is within bounds
            const actualDeleteIndex = deleteIndex % titles.length

            // Clear localStorage for each iteration
            localStorage.clear()

            // First render: add tasks and delete one
            const { result: result1 } = renderHook(() => useTasks(), { wrapper })

            // Add all tasks
            act(() => {
              titles.forEach((title) => {
                result1.current.addTask(title)
              })
            })

            // Get the task to delete
            const taskToDelete = result1.current.state.tasks[actualDeleteIndex]
            const deletedTaskId = taskToDelete.id

            // Delete the task
            act(() => {
              result1.current.deleteTask(deletedTaskId)
            })

            // Verify the task was deleted
            const taskAfterDelete = result1.current.state.tasks.find(
              (t) => t.id === deletedTaskId
            )
            expect(taskAfterDelete).toBeUndefined()

            // Second render: simulate app reload
            const { result: result2 } = renderHook(() => useTasks(), { wrapper })

            // Verify the deleted task is still not present after reload
            const taskAfterReload = result2.current.state.tasks.find(
              (t) => t.id === deletedTaskId
            )
            expect(taskAfterReload).toBeUndefined()

            // Verify the remaining tasks are still present
            expect(result2.current.state.tasks.length).toBe(titles.length - 1)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 13: 編集の永続化
     * Validates: Requirements 5.4
     * 
     * For any task, editing its title and loading from localStorage should
     * preserve the edited content
     */
    it('Property 13: Edit persistence', () => {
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

            // First render: add task and edit it
            const { result: result1 } = renderHook(() => useTasks(), { wrapper })

            let taskId: string

            act(() => {
              result1.current.addTask(originalTitle)
            })

            taskId = result1.current.state.tasks[0].id

            act(() => {
              result1.current.updateTask(taskId, { title: newTitle })
            })

            // Verify the title was updated
            const taskBeforeReload = result1.current.state.tasks.find(
              (t) => t.id === taskId
            )
            expect(taskBeforeReload?.title).toBe(newTitle)

            // Second render: simulate app reload
            const { result: result2 } = renderHook(() => useTasks(), { wrapper })

            // Verify the edited title is preserved after reload
            const taskAfterReload = result2.current.state.tasks.find(
              (t) => t.id === taskId
            )

            expect(taskAfterReload).toBeDefined()
            expect(taskAfterReload?.title).toBe(newTitle)
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Unit Tests', () => {
    it('should provide access to task operations', () => {
      const { result } = renderHook(() => useTasks(), { wrapper })

      // Verify all expected operations are available
      expect(result.current.addTask).toBeDefined()
      expect(result.current.updateTask).toBeDefined()
      expect(result.current.deleteTask).toBeDefined()
      expect(result.current.toggleExpanded).toBeDefined()
      expect(result.current.getChildTasks).toBeDefined()
      expect(result.current.getRootTasks).toBeDefined()
      expect(result.current.state).toBeDefined()
    })

    it('should throw error when used outside TaskProvider', () => {
      // This test verifies the hook throws when not wrapped in TaskProvider
      expect(() => {
        renderHook(() => useTasks())
      }).toThrow('useTaskContext must be used within a TaskProvider')
    })
  })
})
