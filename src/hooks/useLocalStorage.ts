import { useEffect, useRef } from 'react'

/**
 * Custom hook for debounced localStorage operations
 * @param key - The localStorage key
 * @param value - The value to save
 * @param delay - Debounce delay in milliseconds (default: 300ms)
 */
export const useLocalStorage = <T>(
  key: string,
  value: T,
  delay: number = 300
): void => {
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set up new debounced save
    timeoutRef.current = setTimeout(() => {
      try {
        const serialized = JSON.stringify(value)
        localStorage.setItem(key, serialized)
      } catch (error) {
        console.error(`Failed to save to localStorage (key: ${key}):`, error)
      }
    }, delay)

    // Cleanup function
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [key, value, delay])
}
