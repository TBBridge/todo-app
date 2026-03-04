import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TaskProvider } from '../context/TaskContext'
import { TaskHierarchy } from './TaskHierarchy'
import React from 'react'
import type { Task } from '../types/task'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('TaskHierarchy Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Unit Tests', () => {
    const parentTask: Task = {
      id: 'parent-1',
      title: 'Parent Task',
      completed: false,
      parentId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    const childTask1: Task = {
      id: 'child-1',
      title: 'Child Task 1',
      completed: false,
      parentId: 'parent-1',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    const childTask2: Task = {
      id: 'child-2',
      title: 'Child Task 2',
      completed: false,
      parentId: 'parent-1',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    it('should toggle expand/collapse state when expand button is clicked', () => {
      // Setup: Add parent and child tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      render(<TaskHierarchy parentTask={parentTask} level={0} />, { wrapper })

      // Find the expand button
      const expandButton = screen.getByRole('button', { name: /expand task/i })
      expect(expandButton).toBeDefined()

      // Initially, children should not be visible (collapsed by default)
      expect(screen.queryByTestId(`children-${parentTask.id}`)).toBeNull()

      // Click to expand
      fireEvent.click(expandButton)

      // Children should now be visible
      const childrenContainer = screen.getByTestId(`children-${parentTask.id}`)
      expect(childrenContainer).toBeDefined()

      // Verify child tasks are rendered
      expect(screen.getByText('Child Task 1')).toBeDefined()
      expect(screen.getByText('Child Task 2')).toBeDefined()

      // Click to collapse
      const collapseButton = screen.getByRole('button', { name: /collapse task/i })
      fireEvent.click(collapseButton)

      // Children should be hidden again
      expect(screen.queryByTestId(`children-${parentTask.id}`)).toBeNull()
    })

    it('should display child task count in the parent task badge', () => {
      // Setup: Add parent and child tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      render(<TaskHierarchy parentTask={parentTask} level={0} />, { wrapper })

      // The TaskItem component should display the child count badge
      const badge = screen.getByText('2')
      expect(badge).toBeDefined()
      expect(badge.getAttribute('aria-label')).toBe('2 child tasks')
    })

    it('should render hierarchical structure with correct nesting', () => {
      // Create a deeper hierarchy
      const grandchildTask: Task = {
        id: 'grandchild-1',
        title: 'Grandchild Task',
        completed: false,
        parentId: 'child-1',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      // Setup: Add all tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2, grandchildTask])
      )

      render(<TaskHierarchy parentTask={parentTask} level={0} />, { wrapper })

      // Expand parent task
      const parentExpandButton = screen.getByRole('button', { name: /expand task/i })
      fireEvent.click(parentExpandButton)

      // Verify children are visible
      expect(screen.getByText('Child Task 1')).toBeDefined()
      expect(screen.getByText('Child Task 2')).toBeDefined()

      // Expand first child task to show grandchild
      const childExpandButtons = screen.getAllByRole('button', { name: /expand task/i })
      // The first child task should have an expand button (it has a grandchild)
      const child1ExpandButton = childExpandButtons.find((btn) => {
        const parent = btn.closest('[data-testid^="task-hierarchy-"]')
        return parent?.getAttribute('data-testid') === 'task-hierarchy-child-1'
      })

      if (child1ExpandButton) {
        fireEvent.click(child1ExpandButton)

        // Verify grandchild is visible
        expect(screen.getByText('Grandchild Task')).toBeDefined()
      }
    })

    it('should not show expand button for tasks without children', () => {
      // Task with no children
      const taskWithoutChildren: Task = {
        id: 'no-children',
        title: 'Task Without Children',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([taskWithoutChildren])
      )

      render(<TaskHierarchy parentTask={taskWithoutChildren} level={0} />, { wrapper })

      // Should not have an expand button
      const expandButton = screen.queryByRole('button', { name: /expand task/i })
      expect(expandButton).toBeNull()

      // Should still render the task
      expect(screen.getByText('Task Without Children')).toBeDefined()
    })

    it('should apply correct indentation levels to nested tasks', () => {
      // Setup: Add parent and child tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      const { container } = render(
        <TaskHierarchy parentTask={parentTask} level={0} />,
        { wrapper }
      )

      // Expand to show children
      const expandButton = screen.getByRole('button', { name: /expand task/i })
      fireEvent.click(expandButton)

      // Check parent task indentation (level 0)
      const parentTaskItem = container.querySelector('[data-testid="task-item-parent-1"]')
      expect(parentTaskItem?.getAttribute('data-level')).toBe('0')
      expect(parentTaskItem?.getAttribute('style')).toContain('padding-left: 0px')

      // Check child task indentation (level 1)
      const childTaskItem1 = container.querySelector('[data-testid="task-item-child-1"]')
      expect(childTaskItem1?.getAttribute('data-level')).toBe('1')
      expect(childTaskItem1?.getAttribute('style')).toContain('padding-left: 24px')

      const childTaskItem2 = container.querySelector('[data-testid="task-item-child-2"]')
      expect(childTaskItem2?.getAttribute('data-level')).toBe('1')
      expect(childTaskItem2?.getAttribute('style')).toContain('padding-left: 24px')
    })

    it('should maintain expand/collapse state independently for each task', () => {
      // Create two parent tasks with children
      const parent2: Task = {
        id: 'parent-2',
        title: 'Parent Task 2',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      const child3: Task = {
        id: 'child-3',
        title: 'Child Task 3',
        completed: false,
        parentId: 'parent-2',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, parent2, child3])
      )

      render(
        <div>
          <TaskHierarchy parentTask={parentTask} level={0} />
          <TaskHierarchy parentTask={parent2} level={0} />
        </div>,
        { wrapper }
      )

      // Expand first parent
      const expandButtons = screen.getAllByRole('button', { name: /expand task/i })
      fireEvent.click(expandButtons[0])

      // First parent's children should be visible
      expect(screen.getByText('Child Task 1')).toBeDefined()

      // Second parent's children should not be visible
      expect(screen.queryByText('Child Task 3')).toBeNull()

      // Expand second parent
      const expandButtonsAfter = screen.getAllByRole('button', { name: /expand|collapse/i })
      const secondExpandButton = expandButtonsAfter.find((btn) => {
        const parent = btn.closest('[data-testid^="task-hierarchy-"]')
        return parent?.getAttribute('data-testid') === 'task-hierarchy-parent-2'
      })

      if (secondExpandButton) {
        fireEvent.click(secondExpandButton)

        // Both parents' children should now be visible
        expect(screen.getByText('Child Task 1')).toBeDefined()
        expect(screen.getByText('Child Task 3')).toBeDefined()
      }
    })

    it('should update child count when children are added or removed', () => {
      // Start with parent and one child
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1])
      )

      const { rerender } = render(
        <TaskHierarchy parentTask={parentTask} level={0} />,
        { wrapper }
      )

      // Should show count of 1
      expect(screen.getByText('1')).toBeDefined()

      // Add another child
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      // Rerender to reflect the change
      rerender(
        <TaskProvider>
          <TaskHierarchy parentTask={parentTask} level={0} />
        </TaskProvider>
      )

      // Should show count of 2
      expect(screen.getByText('2')).toBeDefined()
    })
  })
})
