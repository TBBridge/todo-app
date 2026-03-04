import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TaskProvider } from '../context/TaskContext'
import { TaskList } from './TaskList'
import React from 'react'
import type { Task } from '../types/task'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('TaskList Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Unit Tests', () => {
    it('should render task list with root tasks', () => {
      // Create test tasks
      const task1: Task = {
        id: 'task-1',
        title: 'First Task',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      const task2: Task = {
        id: 'task-2',
        title: 'Second Task',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      const childTask: Task = {
        id: 'child-1',
        title: 'Child Task',
        completed: false,
        parentId: 'task-1',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      // Setup: Add tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([task1, task2, childTask])
      )

      render(<TaskList />, { wrapper })

      // Should render the task list container
      const taskList = screen.getByTestId('task-list')
      expect(taskList).toBeDefined()

      // Should render both root tasks
      expect(screen.getByText('First Task')).toBeDefined()
      expect(screen.getByText('Second Task')).toBeDefined()

      // Child task should not be visible initially (collapsed)
      expect(screen.queryByText('Child Task')).toBeNull()
    })

    it('should display empty state when no tasks exist', () => {
      // No tasks in localStorage
      render(<TaskList />, { wrapper })

      // Should show empty state
      const emptyState = screen.getByTestId('empty-state')
      expect(emptyState).toBeDefined()

      // Should show empty state message
      expect(screen.getByText('No tasks yet')).toBeDefined()
      expect(screen.getByText('Add your first task to get started')).toBeDefined()

      // Should not show task list
      expect(screen.queryByTestId('task-list')).toBeNull()
    })

    it('should only render root-level tasks, not child tasks', () => {
      // Create parent and child tasks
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

      // Setup: Add tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask1, childTask2])
      )

      render(<TaskList />, { wrapper })

      // Should render parent task
      expect(screen.getByText('Parent Task')).toBeDefined()

      // Child tasks should not be visible at root level (they're collapsed)
      expect(screen.queryByText('Child Task 1')).toBeNull()
      expect(screen.queryByText('Child Task 2')).toBeNull()

      // Should only have one TaskHierarchy component at root level
      const taskList = screen.getByTestId('task-list')
      const hierarchyComponents = taskList.querySelectorAll('[data-testid^="task-hierarchy-"]')
      // Only the parent task hierarchy should be at root level
      expect(hierarchyComponents.length).toBe(1)
    })

    it('should render multiple root tasks in order', () => {
      // Create multiple root tasks
      const tasks: Task[] = [
        {
          id: 'task-1',
          title: 'First Root Task',
          completed: false,
          parentId: null,
          createdAt: 1000,
          updatedAt: 1000,
        },
        {
          id: 'task-2',
          title: 'Second Root Task',
          completed: false,
          parentId: null,
          createdAt: 2000,
          updatedAt: 2000,
        },
        {
          id: 'task-3',
          title: 'Third Root Task',
          completed: false,
          parentId: null,
          createdAt: 3000,
          updatedAt: 3000,
        },
      ]

      // Setup: Add tasks to localStorage
      localStorage.setItem('hierarchical-todo-tasks', JSON.stringify(tasks))

      render(<TaskList />, { wrapper })

      // All root tasks should be rendered
      expect(screen.getByText('First Root Task')).toBeDefined()
      expect(screen.getByText('Second Root Task')).toBeDefined()
      expect(screen.getByText('Third Root Task')).toBeDefined()

      // Should have three TaskHierarchy components
      const taskList = screen.getByTestId('task-list')
      const hierarchyComponents = taskList.querySelectorAll('[data-testid^="task-hierarchy-"]')
      expect(hierarchyComponents.length).toBe(3)
    })

    it('should integrate with TaskHierarchy component', () => {
      // Create a task with children
      const parentTask: Task = {
        id: 'parent-1',
        title: 'Parent Task',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      const childTask: Task = {
        id: 'child-1',
        title: 'Child Task',
        completed: false,
        parentId: 'parent-1',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      // Setup: Add tasks to localStorage
      localStorage.setItem(
        'hierarchical-todo-tasks',
        JSON.stringify([parentTask, childTask])
      )

      render(<TaskList />, { wrapper })

      // Should render TaskHierarchy component
      const hierarchy = screen.getByTestId('task-hierarchy-parent-1')
      expect(hierarchy).toBeDefined()

      // Parent task should be visible
      expect(screen.getByText('Parent Task')).toBeDefined()

      // Should show child count badge (from TaskHierarchy integration)
      expect(screen.getByText('1')).toBeDefined()
    })

    it('should transition from empty state to task list when tasks are added', () => {
      // Start with no tasks
      const { rerender } = render(<TaskList />, { wrapper })

      // Should show empty state
      expect(screen.getByTestId('empty-state')).toBeDefined()
      expect(screen.queryByTestId('task-list')).toBeNull()

      // Add a task
      const newTask: Task = {
        id: 'task-1',
        title: 'New Task',
        completed: false,
        parentId: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      localStorage.setItem('hierarchical-todo-tasks', JSON.stringify([newTask]))

      // Rerender with new context
      rerender(
        <TaskProvider>
          <TaskList />
        </TaskProvider>
      )

      // Should now show task list
      expect(screen.getByTestId('task-list')).toBeDefined()
      expect(screen.queryByTestId('empty-state')).toBeNull()
      expect(screen.getByText('New Task')).toBeDefined()
    })
  })
})
