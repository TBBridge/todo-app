import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import {
  generateId,
  isValidTaskTitle,
  getChildTasks,
  getRootTasks,
  deleteTaskWithChildren,
} from './taskHelpers'
import type { Task } from '../types/task'

describe('Task Helper Functions', () => {
  describe('Property-Based Tests', () => {
    /**
     * Feature: hierarchical-todo-app, Property 2: 空白タスクは無効
     * Validates: Requirements 1.2
     *
     * For any string composed entirely of whitespace, adding it to the task list
     * should be rejected, and the task list should be unchanged
     */
    it('Property 2: Whitespace tasks are invalid - whitespace-only strings are rejected', () => {
      // Generator for whitespace-only strings
      const whitespaceArbitrary = fc.oneof(
        fc.constant(''),
        fc.constant(' '),
        fc.constant('  '),
        fc.constant('\t'),
        fc.constant('\n'),
        fc.constant('\r'),
        fc.constant('   \t\n\r   '),
        fc.stringMatching(/^\s+$/)
      )

      fc.assert(
        fc.property(whitespaceArbitrary, (whitespaceString) => {
          // Verify that whitespace-only strings are invalid
          const isValid = isValidTaskTitle(whitespaceString)
          expect(isValid).toBe(false)
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 5: 子タスク数のカウント
     * Validates: Requirements 2.2
     *
     * For any parent task, the number of its child tasks equals the count of tasks
     * whose parentId matches the parent task's id
     */
    it('Property 5: Child task count - count matches tasks with matching parentId', () => {
      // Generator for a task structure with a parent and children
      const taskStructureArbitrary = fc
        .tuple(
          fc.uuid(), // parent ID
          fc.array(
            fc.record({
              id: fc.uuid(),
              title: fc
                .string({ minLength: 1, maxLength: 100 })
                .filter((s) => s.trim().length > 0),
              completed: fc.boolean(),
              createdAt: fc.integer({ min: 0, max: Date.now() }),
              updatedAt: fc.integer({ min: 0, max: Date.now() }),
            }),
            { minLength: 0, maxLength: 20 }
          )
        )
        .map(([parentId, childData]) => {
          // Create parent task
          const parent: Task = {
            id: parentId,
            title: 'Parent Task',
            completed: false,
            parentId: null,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }

          // Create child tasks with the parent's ID
          const children: Task[] = childData.map((data) => ({
            ...data,
            parentId: parentId,
          }))

          // Create some unrelated tasks
          const unrelated: Task[] = [
            {
              id: crypto.randomUUID(),
              title: 'Unrelated Task',
              completed: false,
              parentId: null,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            },
          ]

          return {
            parent,
            children,
            allTasks: [parent, ...children, ...unrelated],
            expectedCount: children.length,
          }
        })

      fc.assert(
        fc.property(taskStructureArbitrary, ({ parent, allTasks, expectedCount }) => {
          // Get child tasks using the helper function
          const childTasks = getChildTasks(allTasks, parent.id)

          // Verify the count matches
          expect(childTasks.length).toBe(expectedCount)

          // Verify all returned tasks have the correct parentId
          childTasks.forEach((child) => {
            expect(child.parentId).toBe(parent.id)
          })
        }),
        { numRuns: 100 }
      )
    })

    /**
     * Feature: hierarchical-todo-app, Property 10: カスケード削除
     * Validates: Requirements 4.2
     *
     * For any parent task, deleting it should remove all its descendant tasks
     * (children, grandchildren, great-grandchildren, etc.) from the list
     */
    it('Property 10: Cascade delete - deleting parent removes all descendants', () => {
      // Generator for a hierarchical task structure
      const hierarchicalTasksArbitrary = fc
        .tuple(
          fc.uuid(), // grandparent ID
          fc.uuid(), // parent ID
          fc.array(fc.uuid(), { minLength: 0, maxLength: 5 }) // child IDs
        )
        .chain(([grandparentId, parentId, childIds]) => {
          // Create grandparent task
          const grandparent: Task = {
            id: grandparentId,
            title: 'Grandparent Task',
            completed: false,
            parentId: null,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }

          // Create parent task
          const parent: Task = {
            id: parentId,
            title: 'Parent Task',
            completed: false,
            parentId: grandparentId,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }

          // Create child tasks
          const children: Task[] = childIds.map((childId) => ({
            id: childId,
            title: `Child Task ${childId}`,
            completed: false,
            parentId: parentId,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }))

          // Create some unrelated tasks
          const unrelatedIds = fc.sample(fc.uuid(), 2)
          const unrelated: Task[] = unrelatedIds.map((id) => ({
            id,
            title: `Unrelated Task ${id}`,
            completed: false,
            parentId: null,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }))

          const allTasks = [grandparent, parent, ...children, ...unrelated]
          const descendantIds = new Set([grandparentId, parentId, ...childIds])

          return fc.constant({
            allTasks,
            grandparentId,
            descendantIds,
            unrelatedCount: unrelated.length,
          })
        })

      fc.assert(
        fc.property(
          hierarchicalTasksArbitrary,
          ({ allTasks, grandparentId, descendantIds, unrelatedCount }) => {
            // Delete the grandparent task (should cascade to all descendants)
            const result = deleteTaskWithChildren(allTasks, grandparentId)

            // Verify the result only contains unrelated tasks
            expect(result.length).toBe(unrelatedCount)

            // Verify none of the descendant IDs are in the result
            result.forEach((task) => {
              expect(descendantIds.has(task.id)).toBe(false)
            })

            // Verify all remaining tasks are unrelated (have null parentId or are not descendants)
            result.forEach((task) => {
              expect(task.parentId).toBe(null)
            })
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  describe('Unit Tests', () => {
    describe('generateId', () => {
      it('should generate a valid UUID v4', () => {
        const id = generateId()
        // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        expect(id).toMatch(uuidRegex)
      })

      it('should generate unique IDs', () => {
        const ids = new Set()
        for (let i = 0; i < 100; i++) {
          ids.add(generateId())
        }
        expect(ids.size).toBe(100)
      })
    })

    describe('isValidTaskTitle', () => {
      it('should return true for valid titles', () => {
        expect(isValidTaskTitle('Valid task')).toBe(true)
        expect(isValidTaskTitle('a')).toBe(true)
        expect(isValidTaskTitle('  Valid with spaces  ')).toBe(true)
      })

      it('should return false for empty or whitespace-only titles', () => {
        expect(isValidTaskTitle('')).toBe(false)
        expect(isValidTaskTitle(' ')).toBe(false)
        expect(isValidTaskTitle('   ')).toBe(false)
        expect(isValidTaskTitle('\t')).toBe(false)
        expect(isValidTaskTitle('\n')).toBe(false)
      })
    })

    describe('getChildTasks', () => {
      it('should return all child tasks of a parent', () => {
        const tasks: Task[] = [
          {
            id: 'parent',
            title: 'Parent',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
          {
            id: 'child1',
            title: 'Child 1',
            completed: false,
            parentId: 'parent',
            createdAt: 2,
            updatedAt: 2,
          },
          {
            id: 'child2',
            title: 'Child 2',
            completed: false,
            parentId: 'parent',
            createdAt: 3,
            updatedAt: 3,
          },
          {
            id: 'other',
            title: 'Other',
            completed: false,
            parentId: null,
            createdAt: 4,
            updatedAt: 4,
          },
        ]

        const children = getChildTasks(tasks, 'parent')
        expect(children).toHaveLength(2)
        expect(children.map((t) => t.id)).toEqual(['child1', 'child2'])
      })

      it('should return empty array when parent has no children', () => {
        const tasks: Task[] = [
          {
            id: 'task1',
            title: 'Task 1',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
        ]

        const children = getChildTasks(tasks, 'task1')
        expect(children).toEqual([])
      })
    })

    describe('getRootTasks', () => {
      it('should return all tasks with no parent', () => {
        const tasks: Task[] = [
          {
            id: 'root1',
            title: 'Root 1',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
          {
            id: 'child1',
            title: 'Child 1',
            completed: false,
            parentId: 'root1',
            createdAt: 2,
            updatedAt: 2,
          },
          {
            id: 'root2',
            title: 'Root 2',
            completed: false,
            parentId: null,
            createdAt: 3,
            updatedAt: 3,
          },
        ]

        const roots = getRootTasks(tasks)
        expect(roots).toHaveLength(2)
        expect(roots.map((t) => t.id)).toEqual(['root1', 'root2'])
      })

      it('should return empty array when no root tasks exist', () => {
        const tasks: Task[] = [
          {
            id: 'child1',
            title: 'Child 1',
            completed: false,
            parentId: 'parent',
            createdAt: 1,
            updatedAt: 1,
          },
        ]

        const roots = getRootTasks(tasks)
        expect(roots).toEqual([])
      })
    })

    describe('deleteTaskWithChildren', () => {
      it('should delete a task with no children', () => {
        const tasks: Task[] = [
          {
            id: 'task1',
            title: 'Task 1',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
          {
            id: 'task2',
            title: 'Task 2',
            completed: false,
            parentId: null,
            createdAt: 2,
            updatedAt: 2,
          },
        ]

        const result = deleteTaskWithChildren(tasks, 'task1')
        expect(result).toHaveLength(1)
        expect(result[0].id).toBe('task2')
      })

      it('should delete a task and its direct children', () => {
        const tasks: Task[] = [
          {
            id: 'parent',
            title: 'Parent',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
          {
            id: 'child1',
            title: 'Child 1',
            completed: false,
            parentId: 'parent',
            createdAt: 2,
            updatedAt: 2,
          },
          {
            id: 'child2',
            title: 'Child 2',
            completed: false,
            parentId: 'parent',
            createdAt: 3,
            updatedAt: 3,
          },
          {
            id: 'other',
            title: 'Other',
            completed: false,
            parentId: null,
            createdAt: 4,
            updatedAt: 4,
          },
        ]

        const result = deleteTaskWithChildren(tasks, 'parent')
        expect(result).toHaveLength(1)
        expect(result[0].id).toBe('other')
      })

      it('should delete a task and all descendants (grandchildren)', () => {
        const tasks: Task[] = [
          {
            id: 'grandparent',
            title: 'Grandparent',
            completed: false,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
          },
          {
            id: 'parent',
            title: 'Parent',
            completed: false,
            parentId: 'grandparent',
            createdAt: 2,
            updatedAt: 2,
          },
          {
            id: 'child',
            title: 'Child',
            completed: false,
            parentId: 'parent',
            createdAt: 3,
            updatedAt: 3,
          },
          {
            id: 'other',
            title: 'Other',
            completed: false,
            parentId: null,
            createdAt: 4,
            updatedAt: 4,
          },
        ]

        const result = deleteTaskWithChildren(tasks, 'grandparent')
        expect(result).toHaveLength(1)
        expect(result[0].id).toBe('other')
      })
    })
  })
})
