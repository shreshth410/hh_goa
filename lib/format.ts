/**
 * Converts a string to Title Case (first letter of every word capitalized).
 * Handles extra spaces, all-caps input, and mixed case.
 */
export function toTitleCase(str: string): string {
  return str
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => {
      if (word.length === 0) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}
