import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Utility function to combine Tailwind CSS classes conditionally.
 * - `clsx` handles conditional class names (like classnames)
 * - `twMerge` ensures Tailwind classes don’t conflict (e.g., `p-2` vs `p-4`)
 */
export function cn(...inputs: any[]) {
  return twMerge(clsx(inputs))
}
