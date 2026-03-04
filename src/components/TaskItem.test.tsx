import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TaskProvider } from '../context/TaskContext'
import { TaskItem } from './TaskItem'
import React from 'react'
import * as fc from 'fast-check'
import type { Task } from '../types/task'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('TaskItem Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Property-Based Tests', () => {
    it('Property 14: 階層レベルのインデント - For any task, the rendering indent should be proportional to hierarchy level', () => {
      // Feature: hierarchical-todo-app, Property 14: 階層レベルのインデント
      // Validates: Requirements 6.3

      fc.assert(
        fc.property(
          // Generate random task data
          fc.record({
            id: fc.uuid(),
            title: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
            completed: fc.boolean(),
            parentId: fc.oneof(fc.constant(null), fc.uuid()),
            createdAt: fc.integer({ min: 0, max: Date.now() }),
            updatedAt: fc.integer({ min: 0, max: Date.now() }),
          }),
          // Generate random hierarchy level (0-10 is reasonable for testing)
          fc.integer({ min: 0, max: 10 }),
          (task: Task, level: number) => {
            // Render the TaskItem with the given level
            const { container } = render(
              <TaskItem task={task} level={level} />,
              { wrapper }
            )

            // Find the task item element
            const taskItemElement = container.querySelector('.task-item')
            expect(taskItemElement).not.toBeNull()

            // Get the computed padding-left style
            const paddingLeft = taskItemElement?.getAttribute('style')
            expect(paddingLeft).toBeDefined()

            // Expected padding is level * 24px
            const expectedPadding = `${level * 24}px`
            expect(paddingLeft).toContain(`padding-left: ${expectedPadding}`)

            // Verify the level is stored in data attribute
            const dataLevel = taskItemElement?.getAttribute('data-level')
            expect(dataLevel).toBe(level.toString())
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Unit Tests', () => {
    const mockTask: Task = {
      id: 'test-task-1',
      title: 'Test Task',
      completed: false,
      parentId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    it('should toggle completion state when checkbox is clicked', () => {
      const { rerender } = render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const checkbox = screen.getByRole('checkbox') as HTMLInputElement
      expect(checkbox.checked).toBe(false)

      // Click the checkbox to complete the task
      fireEvent.click(checkbox)

      // Get updated task from localStorage
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      const updatedTask = storedTasks.find((t: Task) => t.id === mockTask.id)

      // Rerender with updated task
      if (updatedTask) {
        rerender(<TaskItem task={updatedTask} level={0} />)
        const updatedCheckbox = screen.getByRole('checkbox') as HTMLInputElement
        expect(updatedCheckbox.checked).toBe(true)
      }
    })

    it('should enter edit mode on double click', () => {
      render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const taskTitle = screen.getByText('Test Task')

      // Double click to enter edit mode
      fireEvent.doubleClick(taskTitle)

      // Should show input field
      const editInput = screen.getByDisplayValue('Test Task') as HTMLInputElement
      expect(editInput).toBeDefined()
      expect(editInput.tagName).toBe('INPUT')
    })

    it('should save edit when Enter key is pressed', async () => {
      const { rerender } = render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const taskTitle = screen.getByText('Test Task')

      // Enter edit mode
      fireEvent.doubleClick(taskTitle)

      const editInput = screen.getByDisplayValue('Test Task') as HTMLInputElement

      // Change the title
      fireEvent.change(editInput, { target: { value: 'Updated Task' } })

      // Press Enter to save
      fireEvent.keyDown(editInput, { key: 'Enter', code: 'Enter' })

      // Get updated task from localStorage
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      const updatedTask = storedTasks.find((t: Task) => t.id === mockTask.id)

      // Rerender with updated task
      if (updatedTask) {
        rerender(<TaskItem task={updatedTask} level={0} />)
        
        // Should exit edit mode and show updated title
        expect(screen.queryByDisplayValue('Updated Task')).toBeNull()
        expect(screen.getByText('Updated Task')).toBeDefined()
      }
    })

    it('should cancel edit when Escape key is pressed', () => {
      render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const taskTitle = screen.getByText('Test Task')

      // Enter edit mode
      fireEvent.doubleClick(taskTitle)

      const editInput = screen.getByDisplayValue('Test Task') as HTMLInputElement

      // Change the title
      fireEvent.change(editInput, { target: { value: 'Changed Task' } })

      // Press Escape to cancel
      fireEvent.keyDown(editInput, { key: 'Escape', code: 'Escape' })

      // Should exit edit mode and show original title
      expect(screen.queryByDisplayValue('Changed Task')).toBeNull()
      expect(screen.getByText('Test Task')).toBeDefined()
    })

    it('should save edit when input loses focus', () => {
      const { rerender } = render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const taskTitle = screen.getByText('Test Task')

      // Enter edit mode
      fireEvent.doubleClick(taskTitle)

      const editInput = screen.getByDisplayValue('Test Task') as HTMLInputElement

      // Change the title
      fireEvent.change(editInput, { target: { value: 'Blurred Task' } })

      // Blur the input
      fireEvent.blur(editInput)

      // Get updated task from localStorage
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      const updatedTask = storedTasks.find((t: Task) => t.id === mockTask.id)

      // Rerender with updated task
      if (updatedTask) {
        rerender(<TaskItem task={updatedTask} level={0} />)
        
        // Should exit edit mode and show updated title
        expect(screen.queryByDisplayValue('Blurred Task')).toBeNull()
        expect(screen.getByText('Blurred Task')).toBeDefined()
      }
    })

    it('should delete task when delete button is clicked', () => {
      render(<TaskItem task={mockTask} level={0} />, { wrapper })

      const deleteButton = screen.getByRole('button', { name: /delete task/i })

      // Click delete button
      fireEvent.click(deleteButton)

      // Task should be removed from localStorage
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      const deletedTask = storedTasks.find((t: Task) => t.id === mockTask.id)
      expect(deletedTask).toBeUndefined()
    })

    it('should display child task count badge when task has children', () => {
      // First add a parent task
      const parentTask: Task = {
        id: 'parent-task',
        title: 'Parent Task',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      // Add child tasks to localStorage
      const childTask1: Task = {
        id: 'child-1',
        title: 'Child 1',
        completed: false,
        parentId: 'parent-task',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      const childTask2: Task = {
        id: 'child-2',
        title: 'Child 2',
        completed: false,
        parentId: 'parent-task',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      render(<TaskItem task={parentTask} level={0} />, { wrapper })

      // Should display child count badge
      const badge = screen.getByText('2')
      expect(badge).toBeDefined()
    })

    it('should apply completed styling when task is completed', () => {
      const completedTask: Task = {
        ...mockTask,
        completed: true,
      }

      render(<TaskItem task={completedTask} level={0} />, { wrapper })

      const taskTitle = screen.getByText('Test Task')
      expect(taskTitle.className).toContain('line-through')
      expect(taskTitle.className).toContain('text-gray-400')
    })

    it('should apply correct indentation for different levels', () => {
      const { container: container0 } = render(
        <TaskItem task={mockTask} level={0} />,
        { wrapper }
      )
      const element0 = container0.querySelector('.task-item')
      expect(element0?.getAttribute('style')).toContain('padding-left: 0px')

      const { container: container1 } = render(
        <TaskItem task={mockTask} level={1} />,
        { wrapper }
      )
      const element1 = container1.querySelector('.task-item')
      expect(element1?.getAttribute('style')).toContain('padding-left: 24px')

      const { container: container3 } = render(
        <TaskItem task={mockTask} level={3} />,
        { wrapper }
      )
      const element3 = container3.querySelector('.task-item')
      expect(element3?.getAttribute('style')).toContain('padding-left: 72px')
    })
  })
})
