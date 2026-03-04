import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TaskProvider } from '../context/TaskContext'
import { TaskInput } from './TaskInput'
import React from 'react'

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <TaskProvider>{children}</TaskProvider>
)

describe('TaskInput Component', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Unit Tests', () => {
    it('should add a task with valid input', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Type a valid task title
      fireEvent.change(input, { target: { value: 'Buy groceries' } })
      expect(input.value).toBe('Buy groceries')

      // Click the add button
      fireEvent.click(button)

      // Wait for the input to be cleared
      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Verify the task was added to localStorage
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(1)
      expect(storedTasks[0].title).toBe('Buy groceries')
    })

    it('should add a task when Enter key is pressed', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement

      // Type a valid task title
      fireEvent.change(input, { target: { value: 'Write tests' } })

      // Press Enter key
      fireEvent.keyDown(input, { key: 'Enter', code: 'Enter' })

      // Wait for the input to be cleared
      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Verify the task was added
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(1)
      expect(storedTasks[0].title).toBe('Write tests')
    })

    it('should reject empty input', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Try to add an empty task
      fireEvent.change(input, { target: { value: '' } })
      fireEvent.click(button)

      // Input should remain empty
      expect(input.value).toBe('')

      // No task should be added
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(0)
    })

    it('should reject whitespace-only input', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Try to add a whitespace-only task
      fireEvent.change(input, { target: { value: '   ' } })
      fireEvent.click(button)

      // Input should not be cleared (validation failed)
      expect(input.value).toBe('   ')

      // No task should be added
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(0)
    })

    it('should clear input field after successful addition', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Add a task
      fireEvent.change(input, { target: { value: 'Task 1' } })
      fireEvent.click(button)

      // Input should be cleared
      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Add another task to verify input is ready for next entry
      fireEvent.change(input, { target: { value: 'Task 2' } })
      fireEvent.click(button)

      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Verify both tasks were added
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(2)
    })

    it('should focus input field after adding a task', async () => {
      render(<TaskInput />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Add a task
      fireEvent.change(input, { target: { value: 'Focus test' } })
      fireEvent.click(button)

      // Wait for the input to be cleared
      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Verify input has focus
      expect(document.activeElement).toBe(input)
    })

    it('should call onAdd callback when provided', async () => {
      const onAddMock = vi.fn()
      render(<TaskInput onAdd={onAddMock} />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Add a task
      fireEvent.change(input, { target: { value: 'Callback test' } })
      fireEvent.click(button)

      // Wait for the callback to be called
      await waitFor(() => {
        expect(onAddMock).toHaveBeenCalledTimes(1)
      })
    })

    it('should support adding child tasks with parentId', async () => {
      render(<TaskInput parentId="parent-123" />, { wrapper })

      const input = screen.getByPlaceholderText('Add a new task...') as HTMLInputElement
      const button = screen.getByRole('button', { name: /add task/i })

      // Add a child task
      fireEvent.change(input, { target: { value: 'Child task' } })
      fireEvent.click(button)

      // Wait for the input to be cleared
      await waitFor(() => {
        expect(input.value).toBe('')
      })

      // Verify the task was added with correct parentId
      const storedTasks = JSON.parse(localStorage.getItem('hierarchical-todo-tasks') || '[]')
      expect(storedTasks).toHaveLength(1)
      expect(storedTasks[0].title).toBe('Child task')
      expect(storedTasks[0].parentId).toBe('parent-123')
    })
  })
})
