import { describe, it, expect, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { save, load, clear } from './storage'
import type { Task } from '../types/task'

describe('Storage Utilities', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear()
  })

  describe('Property-Based Tests', () => {
    /**
     * Feature: hierarchical-todo-app, Property 3: タスク追加のラウンドトリップ
     * Validates: Requirements 1.4
     * 
     * For any task, if it is added to the task list, then querying local storage 
     * should get the same task description back
     */
    it('Property 3: Task addition round trip - saving and loading preserves task data', () => {
      // Generator for valid task objects
      const taskArbitrary = fc.record({
        id: fc.uuid(),
        title: fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
        completed: fc.boolean(),
        parentId: fc.oneof(fc.uuid(), fc.constant(null)),
        createdAt: fc.integer({ min: 0, max: Date.now() }),
        updatedAt: fc.integer({ min: 0, max: Date.now() }),
      }) as fc.Arbitrary<Task>

      fc.assert(
        fc.property(taskArbitrary, (task) => {
          // Create a task list with the generated task
          const tasks = [task]
          
          // Save to localStorage
          save(tasks)
          
          // Load from localStorage
          const loadedTasks = load()
          
          // Verify the task was preserved
          expect(loadedTasks).not.toBeNull()
          expect(loadedTasks).toHaveLength(1)
          expect(loadedTasks![0]).toEqual(task)
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 6: 階層構造の永続化
     * Validates: Requirements 2.5
     * 
     * For any hierarchical task structure, saving it to localStorage and loading it back
     * should preserve all parent-child relationships
     */
    it('Property 6: Hierarchy persistence - parent-child relationships are preserved', () => {
      // Generator for a hierarchical task structure
      const hierarchicalTasksArbitrary = fc.array(
        fc.record({
          id: fc.uuid(),
          title: fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
          completed: fc.boolean(),
          parentId: fc.oneof(fc.uuid(), fc.constant(null)),
          createdAt: fc.integer({ min: 0, max: Date.now() }),
          updatedAt: fc.integer({ min: 0, max: Date.now() }),
        }) as fc.Arbitrary<Task>,
        { minLength: 1, maxLength: 20 }
      )

      fc.assert(
        fc.property(hierarchicalTasksArbitrary, (tasks) => {
          // Save the hierarchical structure
          save(tasks)
          
          // Load from localStorage
          const loadedTasks = load()
          
          // Verify all tasks were preserved
          expect(loadedTasks).not.toBeNull()
          expect(loadedTasks).toHaveLength(tasks.length)
          
          // Verify each task's parentId is preserved
          tasks.forEach((originalTask, index) => {
            expect(loadedTasks![index].parentId).toBe(originalTask.parentId)
          })
          
          // Verify the entire structure matches
          expect(loadedTasks).toEqual(tasks)
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 15: データ復元の完全性
     * Validates: Requirements 7.1
     * 
     * For any set of tasks, saving them to localStorage and loading them back
     * should preserve all task properties (id, title, completed, parentId)
     */
    it('Property 15: Data restoration completeness - all task properties are preserved', () => {
      // Generator for multiple tasks with all properties
      const tasksArbitrary = fc.array(
        fc.record({
          id: fc.uuid(),
          title: fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
          completed: fc.boolean(),
          parentId: fc.oneof(fc.uuid(), fc.constant(null)),
          createdAt: fc.integer({ min: 0, max: Date.now() }),
          updatedAt: fc.integer({ min: 0, max: Date.now() }),
        }) as fc.Arbitrary<Task>,
        { minLength: 0, maxLength: 50 }
      )

      fc.assert(
        fc.property(tasksArbitrary, (tasks) => {
          // Save tasks
          save(tasks)
          
          // Load tasks
          const loadedTasks = load()
          
          if (tasks.length === 0) {
            // Empty array should be preserved
            expect(loadedTasks).toEqual([])
          } else {
            // Verify all tasks were loaded
            expect(loadedTasks).not.toBeNull()
            expect(loadedTasks).toHaveLength(tasks.length)
            
            // Verify each property of each task is preserved
            tasks.forEach((originalTask, index) => {
              const loadedTask = loadedTasks![index]
              expect(loadedTask.id).toBe(originalTask.id)
              expect(loadedTask.title).toBe(originalTask.title)
              expect(loadedTask.completed).toBe(originalTask.completed)
              expect(loadedTask.parentId).toBe(originalTask.parentId)
              expect(loadedTask.createdAt).toBe(originalTask.createdAt)
              expect(loadedTask.updatedAt).toBe(originalTask.updatedAt)
            })
          }
        }),
        { numRuns: 100 }
      )
    })
  })

  describe('Unit Tests', () => {
    it('should save and load tasks correctly', () => {
      const tasks: Task[] = [
        {
          id: '123',
          title: 'Test Task',
          completed: false,
          parentId: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]

      save(tasks)
      const loaded = load()

      expect(loaded).toEqual(tasks)
    })

    it('should return null when no data exists', () => {
      const loaded = load()
      expect(loaded).toBeNull()
    })

    it('should clear all tasks', () => {
      const tasks: Task[] = [
        {
          id: '123',
          title: 'Test Task',
          completed: false,
          parentId: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]

      save(tasks)
      clear()
      const loaded = load()

      expect(loaded).toBeNull()
    })

    it('should handle corrupted data gracefully', () => {
      // Manually set invalid JSON
      localStorage.setItem('hierarchical-todo-tasks', 'invalid json')
      
      const loaded = load()
      
      expect(loaded).toBeNull()
      // Verify corrupted data was cleared
      expect(localStorage.getItem('hierarchical-todo-tasks')).toBeNull()
    })

    it('should handle non-array data gracefully', () => {
      // Manually set non-array data
      localStorage.setItem('hierarchical-todo-tasks', JSON.stringify({ not: 'an array' }))
      
      const loaded = load()
      
      expect(loaded).toBeNull()
    })
  })
})
