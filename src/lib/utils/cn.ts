import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Spaja Tailwind klase i rješava konflikte (npr. "px-2" + "px-4" → "px-4"). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
